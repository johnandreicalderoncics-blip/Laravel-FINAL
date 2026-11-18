<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    /**
     * Number of in-stock products shown as floating cards and in the showcase.
     */
    private const FEATURED_COUNT = 6;

    /**
     * The storefront's landing page: featured products, categories with
     * their product counts, and a few headline numbers.
     */
    public function __invoke(): Response
    {
        return Inertia::render('landing', [
            'featured' => Product::query()
                ->active()
                ->with('category')
                ->where('available_quantity', '>', 0)
                ->orderByDesc('price')
                ->limit(self::FEATURED_COUNT)
                ->get()
                ->map(fn (Product $product): array => $product->toStorefrontArray()),
            'categories' => Category::query()
                ->withCount(['products' => fn (Builder $query) => $query->active()])
                ->whereHas('products', fn (Builder $query) => $query->active())
                ->orderByDesc('products_count')
                ->orderBy('category_name')
                ->get()
                ->map(fn (Category $category): array => [
                    'id' => $category->category_id,
                    'name' => $category->category_name,
                    'productCount' => $category->products_count,
                ]),
            'stats' => [
                'products' => Product::query()->active()->count(),
                'inStock' => Product::query()->active()->where('available_quantity', '>', 0)->count(),
            ],
        ]);
    }
}
