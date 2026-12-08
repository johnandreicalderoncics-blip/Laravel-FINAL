<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Inventory;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->limit(100, '')->toString();
        $showMismatch = $request->boolean('mismatch');
        $showLowStock = $request->boolean('low_stock');

        $products = Product::query()
            ->with('inventory')
            ->when($search !== '', fn ($query) => $query
                ->where(function ($query) use ($search) {
                    $query->whereLike('product_name', '%'.$search.'%');
                }))
            ->when($showLowStock, fn ($query) => $query->lowStock())
            ->when($showMismatch, fn ($query) => $query
                ->whereHas('inventory', fn ($inventory) => $inventory
                    ->whereColumn('inventories.quantity_in_stock', '!=', 'products.available_quantity')))
            ->orderBy('product_name')
            ->paginate(20)
            ->withQueryString();

        $products->getCollection()->transform(fn (Product $product): array => [
            'id' => $product->product_id,
            'name' => $product->product_name,
            'status' => $product->status,
            'availableQuantity' => $product->available_quantity,
            'inventoryQuantity' => $product->inventory?->quantity_in_stock,
            'reorderLevel' => $product->reorder_level,
            'lowStock' => $product->isLowStock(),
            'mismatch' => $product->inventory !== null
                && $product->inventory->quantity_in_stock !== $product->available_quantity,
        ]);

        return Inertia::render('inventory/index', [
            'products' => $products,
            'filters' => [
                'search' => $search,
                'mismatch' => $showMismatch,
                'lowStock' => $showLowStock,
            ],
            'lowStockCount' => Product::query()->lowStock()->count(),
            'mismatchCount' => Inventory::query()
                ->whereHas('product', fn ($query) => $query
                    ->whereColumn('inventories.quantity_in_stock', '!=', 'products.available_quantity'))
                ->count(),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate(Inventory::rules());

        DB::transaction(function () use ($product, $validated): void {
            $lockedProduct = Product::query()
                ->whereKey($product->product_id)
                ->lockForUpdate()
                ->firstOrFail();

            $inventory = $lockedProduct->inventory()->lockForUpdate()->first();
            if (! $inventory) {
                $inventory = new Inventory([
                    'product_id' => $lockedProduct->product_id,
                ]);
            }

            $inventory->updateStock((int) $validated['quantity_in_stock']);
            $lockedProduct->refresh();
            $lockedProduct->syncInventory();
        });

        ActivityLog::record(
            $request->user(),
            "Restocked {$product->product_name} to {$validated['quantity_in_stock']} units",
        );

        return back()->with('status', 'Stock updated.');
    }
}
