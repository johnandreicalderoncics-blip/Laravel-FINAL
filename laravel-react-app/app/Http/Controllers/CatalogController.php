<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->limit(100, '')->toString();
        $categoryId = $request->integer('category');
        $status = $request->string('status')->toString();

        $products = Product::query()
            ->with('category')
            ->when($search !== '', fn ($query) => $query->whereLike('product_name', '%'.$search.'%'))
            ->when($categoryId > 0, fn ($query) => $query->where('category_id', $categoryId))
            ->when(in_array($status, Product::STATUSES, true), fn ($query) => $query->where('status', $status))
            ->orderBy('product_name')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('catalog/index', [
            'products' => $products,
            'categories' => Category::query()->orderBy('category_name')->get()->map(fn (Category $category): array => [
                'id' => $category->category_id,
                'name' => $category->category_name,
                'description' => $category->description,
                'productCount' => $category->products()->count(),
            ]),
            'filters' => [
                'search' => $search,
                'category' => $categoryId > 0 ? $categoryId : null,
                'status' => in_array($status, Product::STATUSES, true) ? $status : '',
            ],
        ]);
    }
}
