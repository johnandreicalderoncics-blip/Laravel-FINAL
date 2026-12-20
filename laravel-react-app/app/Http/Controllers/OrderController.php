<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->trim()->limit(100, '')->toString();
        $isStaff = $request->user()->isAdmin() || $request->user()->isEmployee();

        $orders = Order::query()
            ->with(['user', 'orderItems.product'])
            ->when(! $isStaff, fn ($query) => $query->where('user_id', $request->user()->user_id))
            ->when(in_array($status, Order::STATUSES, true), fn ($query) => $query->where('order_status', $status))
            ->when($search !== '' && $isStaff, fn ($query) => $query
                ->where(function ($query) use ($search) {
                    $query->whereHas('user', fn ($user) => $user
                        ->whereLike('name', '%'.$search.'%')
                        ->orWhereLike('email', '%'.$search.'%'))
                        ->orWhere('order_id', is_numeric($search) ? (int) $search : 0);
                }))
            ->recent()
            ->paginate(20)
            ->withQueryString();

        $orders->getCollection()->transform(fn (Order $order): array => [
            'id' => $order->order_id,
            'date' => $order->order_date->toDateString(),
            'status' => $order->order_status,
            'total' => (float) $order->total_price,
            'paymentMethod' => $order->payment_method,
            'customer' => $isStaff ? [
                'name' => $order->user?->name ?? 'Deleted user',
                'email' => $order->user?->email,
            ] : null,
            'itemCount' => $order->orderItems->sum('quantity'),
        ]);

        return Inertia::render('orders/index', [
            'orders' => $orders,
            'statuses' => Order::STATUSES,
            'filters' => [
                'status' => in_array($status, Order::STATUSES, true) ? $status : '',
                'search' => $search,
            ],
            'isStaff' => $isStaff,
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $isStaff = $request->user()->isAdmin() || $request->user()->isEmployee();
        abort_unless($isStaff || $order->user_id === $request->user()->user_id, 404);

        $order->load(['user', 'orderItems.product']);

        return Inertia::render('orders/show', [
            'order' => [
                'id' => $order->order_id,
                'date' => $order->order_date->toDateString(),
                'status' => $order->order_status,
                'total' => (float) $order->total_price,
                'shippingAddress' => $order->shipping_address,
                'contactNumber' => $order->contact_number,
                'paymentMethod' => $order->payment_method,
                'customer' => $isStaff ? [
                    'name' => $order->user?->name ?? 'Deleted user',
                    'email' => $order->user?->email,
                ] : null,
                'items' => $order->orderItems->map(fn ($item): array => [
                    'name' => $item->product?->product_name ?? 'Unavailable product',
                    'quantity' => $item->quantity,
                    'price' => (float) $item->item_price,
                    'subtotal' => $item->subtotal(),
                ]),
            ],
            'isStaff' => $isStaff,
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        abort_unless($request->user()->isAdmin() || $request->user()->isEmployee(), 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        try {
            DB::transaction(function () use ($order, $validated): void {
                $lockedOrder = Order::query()->whereKey($order->order_id)->lockForUpdate()->firstOrFail();
                $this->transitionStatus($lockedOrder, $validated['status']);

                if ($validated['status'] === Order::STATUS_CANCELLED) {
                    $lockedOrder->cancel();
                }
            });
        } catch (RuntimeException $exception) {
            throw ValidationException::withMessages([
                'status' => $exception->getMessage(),
            ]);
        }

        ActivityLog::record(
            $request->user(),
            "Changed order #{$order->order_id} status to {$validated['status']}",
        );

        return back()->with('status', 'Order status updated.');
    }

    public function cancel(Request $request, Order $order): RedirectResponse
    {
        abort_unless($order->user_id === $request->user()->user_id, 404);

        if ($order->order_status !== Order::STATUS_PENDING) {
            throw ValidationException::withMessages([
                'order' => 'Only pending orders can be cancelled.',
            ]);
        }

        try {
            $order->cancel();
        } catch (RuntimeException $exception) {
            throw ValidationException::withMessages([
                'order' => $exception->getMessage(),
            ]);
        }

        ActivityLog::record($request->user(), "Cancelled order #{$order->order_id}");

        return back()->with('status', 'Order cancelled and stock restored.');
    }

    private function transitionStatus(Order $order, string $nextStatus): void
    {
        $allowed = match ($order->order_status) {
            Order::STATUS_PENDING => [
                Order::STATUS_PENDING,
                Order::STATUS_PROCESSING,
                Order::STATUS_CANCELLED,
            ],
            Order::STATUS_PROCESSING => [
                Order::STATUS_PROCESSING,
                Order::STATUS_COMPLETED,
                Order::STATUS_CANCELLED,
            ],
            default => [$order->order_status],
        };

        if (! in_array($nextStatus, $allowed, true)) {
            throw new RuntimeException(
                "Cannot change an {$order->order_status} order to {$nextStatus}.",
            );
        }

        if ($nextStatus !== Order::STATUS_CANCELLED) {
            $order->update(['order_status' => $nextStatus]);
        }
    }
}
