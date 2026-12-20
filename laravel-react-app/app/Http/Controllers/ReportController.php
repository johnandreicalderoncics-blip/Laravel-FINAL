<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function export(Request $request): StreamedResponse
    {
        $from = $request->date('from')?->toDateString();
        $to = $request->date('to')?->toDateString();

        if ($from && $to && $from > $to) {
            [$from, $to] = [$to, $from];
        }

        $orders = Order::query()
            ->completed()
            ->with('user')
            ->when($from, fn ($query) => $query->whereDate('order_date', '>=', $from))
            ->when($to, fn ($query) => $query->whereDate('order_date', '<=', $to))
            ->recent()
            ->get();

        $filename = 'completed-sales-'.($from ?: 'all').'-'.($to ?: 'all').'.csv';

        return response()->streamDownload(function () use ($orders): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, ['Order ID', 'Date', 'Customer', 'Email', 'Status', 'Total']);

            foreach ($orders as $order) {
                fputcsv($output, [
                    $order->order_id,
                    $order->order_date->toDateString(),
                    $order->user?->name ?? 'Deleted user',
                    $order->user?->email,
                    $order->order_status,
                    number_format((float) $order->total_price, 2, '.', ''),
                ]);
            }

            fclose($output);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    public function index(Request $request): Response
    {
        $from = $request->date('from');
        $to = $request->date('to');
        $fromDate = $from?->toDateString();
        $toDate = $to?->toDateString();

        if ($fromDate && $toDate && $fromDate > $toDate) {
            [$fromDate, $toDate] = [$toDate, $fromDate];
        }

        $completed = Order::query()
            ->completed()
            ->when($fromDate, fn ($query) => $query->whereDate('order_date', '>=', $fromDate))
            ->when($toDate, fn ($query) => $query->whereDate('order_date', '<=', $toDate))
            ->with(['user', 'orderItems.product'])
            ->recent()
            ->paginate(20)
            ->withQueryString();

        $completed->getCollection()->transform(fn (Order $order): array => [
            'id' => $order->order_id,
            'date' => $order->order_date->toDateString(),
            'customer' => $order->user?->name ?? 'Deleted user',
            'total' => (float) $order->total_price,
            'itemCount' => $order->orderItems->sum('quantity'),
        ]);

        $periodSales = Order::totalSales($fromDate, $toDate);
        $bestSellers = Product::bestSellers(5)->map(fn (Product $product): array => [
            'id' => $product->product_id,
            'name' => $product->product_name,
            'unitsSold' => (int) $product->units_sold,
            'revenue' => (float) $product->revenue,
        ]);

        return Inertia::render('reports/index', [
            'completedOrders' => $completed,
            'sales' => [
                'periodTotal' => $periodSales,
                'allTimeTotal' => Order::totalSales(),
                'daily' => Order::dailySales(7)->map(fn ($row): array => [
                    'date' => $row->order_date,
                    'ordersCount' => (int) $row->orders_count,
                    'sales' => (float) $row->sales,
                ]),
                'statusCounts' => Order::countByStatus(),
                'bestSellers' => $bestSellers,
            ],
            'filters' => [
                'from' => $fromDate,
                'to' => $toDate,
            ],
        ]);
    }
}
