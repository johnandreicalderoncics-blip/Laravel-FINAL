<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ShopTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_see_active_products_only(): void
    {
        Product::factory()->create(['product_name' => 'Visible Mug']);
        Product::factory()->inactive()->create(['product_name' => 'Hidden Cap']);

        $this->get(route('shop.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('shop/index')
                ->has('products', 1)
                ->where('products.0.name', 'Visible Mug')
                ->where('total', 1)
                ->where('hasMore', false)
            );
    }

    public function test_product_props_expose_what_a_card_needs(): void
    {
        $category = Category::factory()->create(['category_name' => 'Drinks']);
        $product = Product::factory()->create([
            'category_id' => $category->category_id,
            'product_name' => 'Iced Tea',
            'price' => 85,
            'available_quantity' => 7,
            'reorder_level' => 10,
        ]);
        $productImage = ProductImage::factory()->create(['product_id' => $product->product_id]);

        $this->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('products.0.id', $product->product_id)
                ->where('products.0.price', '85.00')
                ->where('products.0.category', 'Drinks')
                ->where('products.0.availableQuantity', 7)
                ->where('products.0.reorderLevel', 10)
                ->where('products.0.imageUrl', route('products.image', [
                    'product' => $product->product_id,
                    'v' => sha1($productImage->contents()),
                ]))
            );
    }

    public function test_products_can_be_filtered_by_category(): void
    {
        $drinks = Category::factory()->create();
        Product::factory()->create(['category_id' => $drinks->category_id, 'product_name' => 'Iced Tea']);
        Product::factory()->create(['product_name' => 'Notebook']);

        $this->get(route('shop.index', ['category' => $drinks->category_id]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'Iced Tea')
                ->where('filters.category', $drinks->category_id)
            );
    }

    public function test_products_can_be_searched_by_name(): void
    {
        Product::factory()->create(['product_name' => 'Wireless Mouse']);
        Product::factory()->create(['product_name' => 'Coffee Mug']);

        $this->get(route('shop.index', ['q' => 'mouse']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'Wireless Mouse')
                ->where('filters.q', 'mouse')
            );
    }

    public function test_search_treats_wildcard_characters_as_plain_text(): void
    {
        Product::factory()->create(['product_name' => 'Wireless Mouse']);

        $this->get(route('shop.index', ['q' => '%']))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('products', 0));
    }

    public function test_out_of_stock_products_can_be_hidden(): void
    {
        Product::factory()->create(['product_name' => 'In Stock', 'available_quantity' => 4]);
        Product::factory()->create(['product_name' => 'Sold Out', 'available_quantity' => 0]);

        $this->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('products', 2));

        $this->get(route('shop.index', ['in_stock' => 1]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'In Stock')
                ->where('filters.inStock', true)
            );
    }

    public function test_products_can_be_sorted_by_price(): void
    {
        Product::factory()->create(['product_name' => 'Mid', 'price' => 200]);
        Product::factory()->create(['product_name' => 'Cheap', 'price' => 50]);
        Product::factory()->create(['product_name' => 'Dear', 'price' => 900]);

        $this->get(route('shop.index', ['sort' => 'price_asc']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('products.0.name', 'Cheap')
                ->where('products.2.name', 'Dear')
            );

        $this->get(route('shop.index', ['sort' => 'price_desc']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('products.0.name', 'Dear'));
    }

    public function test_products_can_be_filtered_by_price_range(): void
    {
        Product::factory()->create(['product_name' => 'Cheap', 'price' => 50]);
        Product::factory()->create(['product_name' => 'Mid', 'price' => 200]);
        Product::factory()->create(['product_name' => 'Dear', 'price' => 900]);

        $this->get(route('shop.index', ['min_price' => 100, 'max_price' => 500]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'Mid')
                ->where('filters.minPrice', 100)
                ->where('filters.maxPrice', 500)
                ->where('priceRange.min', 50)
                ->where('priceRange.max', 900)
            );

        $this->get(route('shop.index', ['min_price' => 100]))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('total', 2));
    }

    public function test_a_reversed_or_negative_price_range_is_corrected(): void
    {
        Product::factory()->create(['price' => 50]);
        Product::factory()->create(['price' => 200]);

        $this->get(route('shop.index', ['min_price' => 500, 'max_price' => 100]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.minPrice', 100)
                ->where('filters.maxPrice', 500)
                ->where('total', 1)
            );

        $this->get(route('shop.index', ['min_price' => -5]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.minPrice', null)
                ->where('total', 2)
            );
    }

    public function test_an_unknown_sort_falls_back_to_the_default(): void
    {
        Product::factory()->create();

        $this->get(route('shop.index', ['sort' => 'drop table']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('filters.sort', 'featured'));
    }

    public function test_products_load_twenty_four_at_a_time(): void
    {
        Product::factory()->count(30)->create();

        $this->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 24)
                ->where('total', 30)
                ->where('hasMore', true)
            );

        $this->get(route('shop.index', ['page' => 2]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('products', 30)
                ->where('hasMore', false)
            );
    }

    public function test_only_categories_with_active_products_are_offered(): void
    {
        $used = Category::factory()->create(['category_name' => 'Used']);
        Product::factory()->create(['category_id' => $used->category_id]);
        Category::factory()->create(['category_name' => 'Empty']);
        $retired = Category::factory()->create(['category_name' => 'Retired']);
        Product::factory()->inactive()->create(['category_id' => $retired->category_id]);

        $this->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('categories', 1)
                ->where('categories.0.name', 'Used')
            );
    }

    public function test_guests_get_an_empty_cart(): void
    {
        $this->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('auth.user', null)
                ->where('cart.count', 0)
            );
    }

    public function test_a_customer_sees_their_cart_quantities(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 3,
        ]);
        CartItem::factory()->create(['quantity' => 9]);

        $this->actingAs($user)
            ->get(route('shop.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('auth.user.name', $user->name)
                ->where('cart.count', 3)
                ->where("cart.quantities.{$product->product_id}", 3)
            );
    }
}
