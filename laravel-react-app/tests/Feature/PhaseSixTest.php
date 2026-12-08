<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseSixTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_only_see_their_own_orders(): void
    {
        $customer = User::factory()->create();
        $other = User::factory()->create();
        $own = Order::factory()->create(['user_id' => $customer->user_id]);
        $foreign = Order::factory()->create(['user_id' => $other->user_id]);

        $this->actingAs($customer)
            ->get(route('orders.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('orders.data', 1)
                ->where('orders.data.0.id', $own->order_id));

        $this->actingAs($customer)
            ->get(route('orders.show', $foreign))
            ->assertNotFound();

        $this->actingAs($customer)
            ->get(route('orders.show', $own))
            ->assertOk();
    }

    public function test_employee_can_view_all_orders_and_customer_cannot_update_status(): void
    {
        $employee = User::factory()->employee()->create();
        $customer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $customer->user_id]);

        $this->actingAs($employee)
            ->get(route('orders.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('isStaff', true)
                ->has('orders.data', 1));

        $this->actingAs($customer)
            ->patch(route('orders.status.update', $order), [
                'status' => Order::STATUS_PROCESSING,
            ])
            ->assertForbidden();
    }

    public function test_employee_can_move_pending_order_to_processing(): void
    {
        $employee = User::factory()->employee()->create();
        $order = Order::factory()->create(['order_status' => Order::STATUS_PENDING]);

        $this->actingAs($employee)
            ->patch(route('orders.status.update', $order), [
                'status' => Order::STATUS_PROCESSING,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('orders', [
            'order_id' => $order->order_id,
            'order_status' => Order::STATUS_PROCESSING,
        ]);
        $this->assertDatabaseHas('logs', [
            'user_id' => $employee->user_id,
            'action' => "Changed order #{$order->order_id} status to processing",
        ]);
    }

    public function test_invalid_status_transition_is_rejected(): void
    {
        $employee = User::factory()->employee()->create();
        $order = Order::factory()->create(['order_status' => Order::STATUS_PENDING]);

        $this->actingAs($employee)
            ->patch(route('orders.status.update', $order), [
                'status' => Order::STATUS_COMPLETED,
            ])
            ->assertSessionHasErrors('status');

        $this->assertDatabaseHas('orders', [
            'order_id' => $order->order_id,
            'order_status' => Order::STATUS_PENDING,
        ]);
    }

    public function test_staff_cannot_update_completed_or_cancelled_orders(): void
    {
        $employee = User::factory()->employee()->create();

        foreach ([Order::STATUS_COMPLETED, Order::STATUS_CANCELLED] as $status) {
            $order = Order::factory()->create(['order_status' => $status]);

            $this->actingAs($employee)
                ->patch(route('orders.status.update', $order), [
                    'status' => $status === Order::STATUS_COMPLETED
                        ? Order::STATUS_CANCELLED
                        : Order::STATUS_PENDING,
                ])
                ->assertSessionHasErrors('status');
        }
    }

    public function test_customer_can_cancel_pending_order_and_restore_stock_once(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create(['available_quantity' => 3]);
        $order = Order::factory()->create([
            'user_id' => $customer->user_id,
            'order_status' => Order::STATUS_PENDING,
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->order_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
            'item_price' => $product->price,
        ]);

        $this->actingAs($customer)
            ->post(route('orders.cancel', $order))
            ->assertRedirect();

        $this->assertDatabaseHas('orders', [
            'order_id' => $order->order_id,
            'order_status' => Order::STATUS_CANCELLED,
        ]);
        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 5,
        ]);

        $this->actingAs($customer)
            ->post(route('orders.cancel', $order))
            ->assertSessionHasErrors('order');

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 5,
        ]);
    }

    public function test_customer_cannot_cancel_processing_order(): void
    {
        $customer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $customer->user_id,
            'order_status' => Order::STATUS_PROCESSING,
        ]);

        $this->actingAs($customer)
            ->post(route('orders.cancel', $order))
            ->assertSessionHasErrors('order');

        $this->assertDatabaseHas('orders', [
            'order_id' => $order->order_id,
            'order_status' => Order::STATUS_PROCESSING,
        ]);
    }
}
