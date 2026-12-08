<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request): Response
    {
        $request->user()->cartItems()
            ->whereHas('product', fn ($query) => $query
                ->where('status', '!=', Product::STATUS_ACTIVE)
                ->orWhere('available_quantity', '<=', 0))
            ->delete();

        $items = $request->user()->cartItems()
            ->with('product.category')
            ->get()
            ->filter(fn (CartItem $item): bool => $item->product !== null
                && $item->product->isActive())
            ->values();

        $subtotal = $items->sum(fn (CartItem $item): float => $item->subtotal());

        return Inertia::render('cart/index', [
            'items' => $items->map(fn (CartItem $item): array => [
                'cartItemId' => $item->cart_item_id,
                'productId' => $item->product_id,
                'name' => $item->product->product_name,
                'imageUrl' => $item->product->image
                    ? Storage::disk('public')->url($item->product->image)
                    : null,
                'price' => (float) $item->product->price,
                'quantity' => $item->quantity,
                'availableQuantity' => $item->product->available_quantity,
                'subtotal' => $item->subtotal(),
            ]),
            'subtotal' => round($subtotal, 2),
        ]);
    }

    public function clearUnavailable(Request $request): RedirectResponse
    {
        $request->user()->cartItems()
            ->whereHas('product', fn ($query) => $query->where('status', '!=', Product::STATUS_ACTIVE))
            ->delete();

        return back()->with('status', 'Unavailable cart items removed.');
    }
}
