<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * A single product's page. Inactive products are hidden from customers.
     */
    public function show(Product $product): Response
    {
        abort_unless($product->isActive(), 404);

        return Inertia::render('products/show', [
            'product' => $product->load('category')->toStorefrontArray(),
        ]);
    }
}
