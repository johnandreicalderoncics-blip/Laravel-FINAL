<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartItemTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_sent_to_login_when_adding_to_the_cart(): void
    {
        $product = Product::factory()->create();

        $this->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 1])
            ->assertRedirect(route('login'));

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_a_customer_can_add_a_product_to_the_cart(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 5]);

        $this->actingAs($user)
            ->from(route('shop.index'))
            ->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 2])
            ->assertRedirect(route('shop.index'))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('cart_items', [
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
        ]);
    }

    public function test_adding_the_same_product_again_increases_the_quantity(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 5]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($user)
            ->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 2]);

        $this->assertDatabaseCount('cart_items', 1);
        $this->assertDatabaseHas('cart_items', ['product_id' => $product->product_id, 'quantity' => 3]);
    }

    public function test_a_customer_cannot_add_more_than_the_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 2]);

        $this->actingAs($user)
            ->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 3])
            ->assertSessionHasErrors(['quantity' => 'Only 2 left in stock.']);

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_an_out_of_stock_product_cannot_be_added(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 0]);

        $this->actingAs($user)
            ->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 1])
            ->assertSessionHasErrors(['quantity' => 'This product is out of stock.']);
    }

    public function test_an_inactive_product_cannot_be_added(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->inactive()->create();

        $this->actingAs($user)
            ->post(route('cart.items.store'), ['product_id' => $product->product_id, 'quantity' => 1])
            ->assertSessionHasErrors('product_id');

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_a_customer_can_change_a_quantity(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 5]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($user)
            ->patch(route('cart.items.update', $product), ['quantity' => 4])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('cart_items', ['product_id' => $product->product_id, 'quantity' => 4]);
    }

    public function test_a_quantity_cannot_be_raised_above_the_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 5]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($user)
            ->patch(route('cart.items.update', $product), ['quantity' => 6])
            ->assertSessionHasErrors(['quantity' => 'Only 5 left in stock.']);

        $this->assertDatabaseHas('cart_items', ['product_id' => $product->product_id, 'quantity' => 1]);
    }

    public function test_a_customer_can_remove_a_product(): void
    {
        $user = User::factory()->create();
        $item = CartItem::factory()->create(['user_id' => $user->user_id]);

        $this->actingAs($user)
            ->delete(route('cart.items.destroy', $item->product_id))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_a_customer_cannot_touch_another_customers_cart(): void
    {
        $user = User::factory()->create();
        $otherItem = CartItem::factory()->create(['quantity' => 2]);

        $this->actingAs($user)
            ->patch(route('cart.items.update', $otherItem->product_id), ['quantity' => 1])
            ->assertNotFound();

        $this->actingAs($user)->delete(route('cart.items.destroy', $otherItem->product_id));

        $this->assertDatabaseHas('cart_items', [
            'cart_item_id' => $otherItem->cart_item_id,
            'quantity' => 2,
        ]);
    }
}
