<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ProductPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_open_an_active_product(): void
    {
        $product = Product::factory()->create([
            'product_name' => 'Desk Organizer',
            'description' => 'Five compartments',
        ]);

        $this->get(route('products.show', $product))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('products/show')
                ->where('product.id', $product->product_id)
                ->where('product.name', 'Desk Organizer')
                ->where('product.description', 'Five compartments')
            );
    }

    public function test_an_inactive_product_is_not_found(): void
    {
        $product = Product::factory()->inactive()->create();

        $this->get(route('products.show', $product))->assertNotFound();
    }

    public function test_an_unknown_product_is_not_found(): void
    {
        $this->get('/products/999999')->assertNotFound();
    }
}
