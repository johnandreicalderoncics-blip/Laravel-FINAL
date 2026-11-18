<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class LandingPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_see_the_landing_page_with_featured_products(): void
    {
        $gadgets = Category::factory()->create(['category_name' => 'Gadgets']);
        Product::factory()->for($gadgets)->create(['product_name' => 'Smart Lamp', 'price' => 999, 'available_quantity' => 5]);
        Product::factory()->for($gadgets)->create(['product_name' => 'Sold Out Speaker', 'available_quantity' => 0]);
        Product::factory()->for($gadgets)->inactive()->create(['product_name' => 'Hidden Gadget']);

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('landing')
                ->has('featured', 1)
                ->where('featured.0.name', 'Smart Lamp')
                ->has('categories', 1)
                ->where('categories.0.name', 'Gadgets')
                ->where('categories.0.productCount', 2)
                ->where('stats.products', 2)
                ->where('stats.inStock', 1)
            );
    }

    public function test_categories_without_active_products_are_left_out(): void
    {
        $empty = Category::factory()->create();
        Product::factory()->for($empty)->inactive()->create();

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->has('categories', 0));
    }
}
