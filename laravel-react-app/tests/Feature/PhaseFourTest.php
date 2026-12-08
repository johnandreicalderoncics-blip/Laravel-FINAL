<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseFourTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_view_cart_and_totals(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price' => 125, 'available_quantity' => 10]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 3,
        ]);

        $this->actingAs($user)
            ->get(route('cart.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('subtotal', 375)
                ->where('items.0.quantity', 3));
    }

    public function test_cart_page_removes_inactive_and_unavailable_items(): void
    {
        $user = User::factory()->create();
        $inactive = Product::factory()->inactive()->create();
        $soldOut = Product::factory()->create(['available_quantity' => 0]);
        $active = Product::factory()->create(['available_quantity' => 4]);
        CartItem::factory()->create(['user_id' => $user->user_id, 'product_id' => $inactive->product_id]);
        CartItem::factory()->create(['user_id' => $user->user_id, 'product_id' => $soldOut->product_id]);
        CartItem::factory()->create(['user_id' => $user->user_id, 'product_id' => $active->product_id]);

        $this->actingAs($user)
            ->get(route('cart.index'))
            ->assertOk();

        $this->assertDatabaseMissing('cart_items', ['product_id' => $inactive->product_id]);
        $this->assertDatabaseMissing('cart_items', ['product_id' => $soldOut->product_id]);
        $this->assertDatabaseHas('cart_items', ['product_id' => $active->product_id]);
    }

    public function test_checkout_requires_shipping_contact_and_payment(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($user)
            ->post(route('checkout.store'), [])
            ->assertSessionHasErrors(['shipping_address', 'contact_number', 'payment_method']);
    }

    public function test_checkout_creates_order_deducts_stock_and_clears_cart(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'price' => 250,
            'available_quantity' => 5,
        ]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
        ]);

        $this->actingAs($user)
            ->post(route('checkout.store'), [
                'shipping_address' => '123 Test Street',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertRedirect(route('cart.index'));

        $order = Order::where('user_id', $user->user_id)->firstOrFail();
        $this->assertSame('500.00', $order->total_price);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->order_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
            'item_price' => '250.00',
        ]);
        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 3,
        ]);
        $this->assertDatabaseMissing('cart_items', ['user_id' => $user->user_id]);
    }

    public function test_checkout_rejects_empty_cart(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('checkout.store'), [
                'shipping_address' => '123 Test Street',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertSessionHasErrors('cart');
    }

    public function test_checkout_revalidates_stock_and_does_not_create_order(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 1]);
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 3,
        ]);

        $this->actingAs($user)
            ->post(route('checkout.store'), [
                'shipping_address' => '123 Test Street',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertSessionHasErrors('quantity');

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 1,
        ]);
    }

    public function test_checkout_rejects_inactive_cart_product(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->inactive()->create();
        CartItem::factory()->create([
            'user_id' => $user->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($user)
            ->post(route('checkout.store'), [
                'shipping_address' => '123 Test Street',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertSessionHasErrors('cart');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_last_unit_cannot_be_sold_twice_when_checkouts_race(): void
    {
        $first = User::factory()->create();
        $second = User::factory()->create();
        $product = Product::factory()->create([
            'price' => 100,
            'available_quantity' => 1,
        ]);

        CartItem::factory()->create([
            'user_id' => $first->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);
        CartItem::factory()->create([
            'user_id' => $second->user_id,
            'product_id' => $product->product_id,
            'quantity' => 1,
        ]);

        $this->actingAs($first)
            ->post(route('checkout.store'), [
                'shipping_address' => 'First Address',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertRedirect(route('cart.index'));

        $this->actingAs($second)
            ->post(route('checkout.store'), [
                'shipping_address' => 'Second Address',
                'contact_number' => '09171234567',
                'payment_method' => 'cash_on_delivery',
            ])
            ->assertSessionHasErrors('quantity');

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 0,
        ]);
    }
}
