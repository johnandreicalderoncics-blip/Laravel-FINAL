<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CartItemController extends Controller
{
    /**
     * Add a product to the cart, or increase its quantity if it is already there.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            ...CartItem::rules(),
            'product_id' => [
                'required',
                'integer',
                Rule::exists('products', 'product_id')->where('status', Product::STATUS_ACTIVE),
            ],
        ]);

        $product = Product::findOrFail($data['product_id']);
        $cartItem = $request->user()->cartItems()->firstOrNew(['product_id' => $product->product_id]);
        $quantity = ($cartItem->exists ? $cartItem->quantity : 0) + $data['quantity'];

        $this->ensureInStock($product, $quantity);

        $cartItem->fill(['quantity' => $quantity])->save();

        return back();
    }

    /**
     * Set the quantity of a product that is already in the cart.
     */
    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate(['quantity' => CartItem::rules()['quantity']]);

        $cartItem = $request->user()->cartItems()->where('product_id', $product->product_id)->firstOrFail();

        $this->ensureInStock($product, $data['quantity']);

        $cartItem->update(['quantity' => $data['quantity']]);

        return back();
    }

    /**
     * Take a product out of the cart.
     */
    public function destroy(Request $request, Product $product): RedirectResponse
    {
        $request->user()->cartItems()->where('product_id', $product->product_id)->delete();

        return back();
    }

    /**
     * @throws ValidationException when the cart would hold more than is in stock
     */
    private function ensureInStock(Product $product, int $quantity): void
    {
        if ($quantity <= $product->available_quantity) {
            return;
        }

        throw ValidationException::withMessages([
            'quantity' => $product->available_quantity === 0
                ? 'This product is out of stock.'
                : "Only {$product->available_quantity} left in stock.",
        ]);
    }
}
