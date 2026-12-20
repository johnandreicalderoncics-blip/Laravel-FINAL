<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseThreeTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_and_employee_can_open_catalog_management(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('catalog.index'))
            ->assertOk();

        $this->actingAs(User::factory()->employee()->create())
            ->get(route('catalog.index'))
            ->assertOk();
    }

    public function test_customer_cannot_open_catalog_management(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('catalog.index'))
            ->assertForbidden();
    }

    public function test_employee_can_create_update_and_archive_products(): void
    {
        $employee = User::factory()->employee()->create();
        $category = Category::factory()->create();

        $this->actingAs($employee)
            ->post(route('catalog.products.store'), [
                'category_id' => $category->category_id,
                'product_name' => 'New Product',
                'description' => 'Product description',
                'price' => 250,
                'available_quantity' => 12,
                'reorder_level' => 5,
                'status' => Product::STATUS_ACTIVE,
            ])
            ->assertRedirect();

        $product = Product::where('product_name', 'New Product')->firstOrFail();

        $this->actingAs($employee)
            ->post(route('catalog.products.update', $product), [
                '_method' => 'PATCH',
                'category_id' => $category->category_id,
                'product_name' => 'Updated Product',
                'description' => 'Updated description',
                'price' => 275.5,
                'available_quantity' => 9,
                'reorder_level' => 4,
                'status' => Product::STATUS_ACTIVE,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'product_name' => 'Updated Product',
            'price' => '275.50',
            'available_quantity' => 9,
        ]);

        $this->actingAs($employee)
            ->post(route('catalog.products.archive', $product))
            ->assertRedirect();

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'status' => Product::STATUS_INACTIVE,
        ]);

        $this->get(route('shop.index'))
            ->assertInertia(fn ($page) => $page->has('products', 0));
    }

    public function test_archived_products_are_hidden_and_can_be_restored(): void
    {
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->inactive()->create();

        $this->actingAs($admin)
            ->post(route('catalog.products.restore', $product))
            ->assertRedirect();

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'status' => Product::STATUS_ACTIVE,
        ]);
    }

    public function test_category_crud_protects_categories_that_have_products(): void
    {
        $employee = User::factory()->employee()->create();

        $this->actingAs($employee)
            ->post(route('catalog.categories.store'), [
                'category_name' => 'Office',
                'description' => 'Office items',
            ])
            ->assertRedirect();

        $category = Category::where('category_name', 'Office')->firstOrFail();
        Product::factory()->create(['category_id' => $category->category_id]);

        $this->actingAs($employee)
            ->delete(route('catalog.categories.destroy', $category))
            ->assertSessionHasErrors('category');

        $this->actingAs($employee)
            ->patch(route('catalog.categories.update', $category), [
                'category_name' => 'Workplace',
                'description' => 'Updated',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'category_id' => $category->category_id,
            'category_name' => 'Workplace',
        ]);
    }

    public function test_unused_category_can_be_deleted(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->delete(route('catalog.categories.destroy', $category))
            ->assertRedirect();

        $this->assertDatabaseMissing('categories', ['category_id' => $category->category_id]);
    }

    public function test_product_with_order_history_cannot_be_deleted(): void
    {
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->create();
        $order = Order::factory()->create();

        OrderItem::factory()->create([
            'order_id' => $order->order_id,
            'product_id' => $product->product_id,
        ]);

        $this->actingAs($admin)
            ->from(route('catalog.index'))
            ->followingRedirects()
            ->delete(route('catalog.products.destroy', $product))
            ->assertInertia(fn ($page) => $page->where(
                'errors.product',
                'This product has order history and cannot be deleted. Archive it instead.',
            ));

        $this->assertDatabaseHas('products', ['product_id' => $product->product_id]);
    }

    public function test_unused_product_can_be_deleted(): void
    {
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->create();

        $this->actingAs($admin)
            ->delete(route('catalog.products.destroy', $product))
            ->assertRedirect();

        $this->assertDatabaseMissing('products', ['product_id' => $product->product_id]);
    }
}
