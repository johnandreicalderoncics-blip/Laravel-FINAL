<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ManagedProductController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate(Product::rules());

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('products', 'public');
        } else {
            unset($validated['image']);
        }

        $product = Product::create($validated);
        ActivityLog::record($request->user(), "Created product {$product->product_name}");

        return back()->with('status', 'Product created.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate(Product::rules());

        if ($request->hasFile('image')) {
            $oldImage = $product->image;
            $validated['image'] = $request->file('image')->store('products', 'public');
            if ($oldImage) {
                Storage::disk('public')->delete($oldImage);
            }
        } else {
            unset($validated['image']);
        }

        $product->update($validated);
        ActivityLog::record($request->user(), "Updated product {$product->product_name}");

        return back()->with('status', 'Product updated.');
    }

    public function archive(Request $request, Product $product): RedirectResponse
    {
        $product->update(['status' => Product::STATUS_INACTIVE]);
        ActivityLog::record($request->user(), "Archived product {$product->product_name}");

        return back()->with('status', 'Product archived.');
    }

    public function restore(Request $request, Product $product): RedirectResponse
    {
        $product->update(['status' => Product::STATUS_ACTIVE]);
        ActivityLog::record($request->user(), "Restored product {$product->product_name}");

        return back()->with('status', 'Product restored.');
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        if ($product->orderItems()->exists()) {
            throw ValidationException::withMessages([
                'product' => 'Products with order history cannot be deleted.',
            ]);
        }

        $name = $product->product_name;
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
        $product->delete();
        ActivityLog::record($request->user(), "Deleted product {$name}");

        return back()->with('status', 'Product deleted.');
    }
}
