<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    /**
     * Number of products added by each "Show More".
     */
    private const PER_PAGE = 24;

    private const SORT_FEATURED = 'featured';

    private const SORTS = [self::SORT_FEATURED, 'price_asc', 'price_desc', 'newest'];

    /**
     * The storefront's product list, with search, category, stock and sort filters.
     */
    public function index(Request $request): Response
    {
        $filters = $this->filters($request);
        $page = max(1, $request->integer('page', 1));

        $query = Product::query()
            ->active()
            ->with('category')
            ->when($filters['category'], fn (Builder $query, int $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['q'] !== '', fn (Builder $query) => $query->whereLike('product_name', '%'.addcslashes($filters['q'], '%_\\').'%'))
            ->when($filters['inStock'], fn (Builder $query) => $query->where('available_quantity', '>', 0));

        $total = $query->count();
        $visible = self::PER_PAGE * $page;

        $products = $this->sorted($query, $filters['sort'])
            ->limit($visible)
            ->get()
            ->map(fn (Product $product): array => $product->toStorefrontArray());

        return Inertia::render('shop/index', [
            'products' => $products,
            'total' => $total,
            'hasMore' => $total > $visible,
            'page' => $page,
            'filters' => $filters,
            'categories' => Category::query()
                ->whereHas('products', fn (Builder $query) => $query->active())
                ->orderBy('category_name')
                ->get()
                ->map(fn (Category $category): array => [
                    'id' => $category->category_id,
                    'name' => $category->category_name,
                ]),
        ]);
    }

    /**
     * Read the filters from the query string, replacing anything unknown with its default.
     *
     * @return array{q: string, category: int|null, sort: string, inStock: bool}
     */
    private function filters(Request $request): array
    {
        $sort = $request->string('sort')->toString();

        return [
            'q' => $request->string('q')->trim()->limit(100, '')->toString(),
            'category' => $request->integer('category') ?: null,
            'sort' => in_array($sort, self::SORTS, true) ? $sort : self::SORT_FEATURED,
            'inStock' => $request->boolean('in_stock'),
        ];
    }

    /**
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    private function sorted(Builder $query, string $sort): Builder
    {
        return match ($sort) {
            'price_asc' => $query->orderBy('price')->orderBy('product_id'),
            'price_desc' => $query->orderByDesc('price')->orderBy('product_id'),
            'newest' => $query->orderByDesc('created_at')->orderByDesc('product_id'),
            default => $query->orderBy('product_id'),
        };
    }
}
