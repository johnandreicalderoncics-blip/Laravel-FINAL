<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        $items = $request->user()->cartItems()->with('product')->get();

        if ($items->isEmpty()) {
            return redirect()->route('cart.index')->with('status', 'Your cart is empty.');
        }

        $subtotal = $items
            ->filter(fn (CartItem $item): bool => $item->product !== null && $item->product->isActive())
            ->sum(fn (CartItem $item): float => $item->subtotal());

        return Inertia::render('checkout/index', [
            'profile' => $request->user()->only('name', 'phone_number', 'address'),
            'paymentMethods' => Order::PAYMENT_METHODS,
            'subtotal' => round($subtotal, 2),
            'grandTotal' => round($subtotal, 2),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate(Order::rules());

        try {
            $order = DB::transaction(function () use ($request, $validated): Order {
                $cartItems = $request->user()->cartItems()
                    ->with('product')
                    ->lockForUpdate()
                    ->get();

                if ($cartItems->isEmpty()) {
                    throw ValidationException::withMessages([
                        'cart' => 'Your cart is empty.',
                    ]);
                }

                $total = 0.0;

                foreach ($cartItems as $item) {
                    $product = Product::query()
                        ->whereKey($item->product_id)
                        ->lockForUpdate()
                        ->first();

                    if (! $product || ! $product->isActive()) {
                        throw ValidationException::withMessages([
                            'cart' => 'An item in your cart is no longer available.',
                        ]);
                    }

                    if ($item->quantity > $product->available_quantity) {
                        throw ValidationException::withMessages([
                            'quantity' => "Only {$product->available_quantity} of {$product->product_name} are available.",
                        ]);
                    }

                    $total += $item->quantity * (float) $product->price;
                }

                $order = Order::create([
                    'user_id' => $request->user()->user_id,
                    'order_date' => now()->toDateString(),
                    'total_price' => round($total, 2),
                    'order_status' => Order::STATUS_PENDING,
                    'shipping_address' => $validated['shipping_address'],
                    'contact_number' => $validated['contact_number'],
                    'payment_method' => $validated['payment_method'],
                ]);

                foreach ($cartItems as $item) {
                    $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->firstOrFail();

                    $order->orderItems()->create([
                        'product_id' => $product->product_id,
                        'quantity' => $item->quantity,
                        'item_price' => $product->price,
                    ]);

                    $product->adjustStock(-$item->quantity);
                }

                $request->user()->cartItems()->delete();

                ActivityLog::record($request->user(), "Placed order #{$order->order_id}");

                return $order;
            });
        } catch (ValidationException $exception) {
            throw $exception;
        }

        return redirect()->route('cart.index')->with('status', "Order #{$order->order_id} placed successfully.");
    }
}
