<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ManagedProductController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate(Product::rules());
        unset($validated['image']);

        $product = DB::transaction(function () use ($request, $validated): Product {
            $product = Product::create($validated);

            if ($request->hasFile('image')) {
                $product->storeImage($request->file('image'));
            }

            return $product;
        });

        ActivityLog::record($request->user(), "Created product {$product->product_name}");

        return back()->with('status', 'Product created.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate(Product::rules());
        unset($validated['image']);

        DB::transaction(function () use ($request, $product, $validated): void {
            $product->update($validated);

            if ($request->hasFile('image')) {
                $product->storeImage($request->file('image'));
            }
        });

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
                'product' => 'This product has order history and cannot be deleted. Archive it instead.',
            ]);
        }

        $name = $product->product_name;
        $product->delete();
        ActivityLog::record($request->user(), "Deleted product {$name}");

        return back()->with('status', 'Product deleted.');
    }
}
