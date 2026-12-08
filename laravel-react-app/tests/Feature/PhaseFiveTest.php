<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

class PhaseFiveTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_and_employee_can_open_inventory(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('inventory.index'))
            ->assertOk();

        $this->actingAs(User::factory()->employee()->create())
            ->get(route('inventory.index'))
            ->assertOk();
    }

    public function test_customer_cannot_open_inventory(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('inventory.index'))
            ->assertForbidden();
    }

    public function test_employee_can_restock_product_and_sync_inventory(): void
    {
        $employee = User::factory()->employee()->create();
        $product = Product::factory()->create(['available_quantity' => 3]);

        $this->actingAs($employee)
            ->patch(route('inventory.update', $product), [
                'quantity_in_stock' => 25,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 25,
        ]);
        $this->assertDatabaseHas('inventories', [
            'product_id' => $product->product_id,
            'quantity_in_stock' => 25,
        ]);
        $this->assertDatabaseHas('logs', [
            'user_id' => $employee->user_id,
            'action' => "Restocked {$product->product_name} to 25 units",
        ]);
    }

    public function test_negative_restock_quantity_is_rejected(): void
    {
        $employee = User::factory()->employee()->create();
        $product = Product::factory()->create(['available_quantity' => 3]);

        $this->actingAs($employee)
            ->patch(route('inventory.update', $product), [
                'quantity_in_stock' => -1,
            ])
            ->assertSessionHasErrors('quantity_in_stock');

        $this->assertDatabaseHas('products', [
            'product_id' => $product->product_id,
            'available_quantity' => 3,
        ]);
    }

    public function test_inventory_page_reports_low_stock_and_mismatches(): void
    {
        $admin = User::factory()->admin()->create();
        $low = Product::factory()->lowStock()->create();
        $mismatch = Product::factory()->create([
            'available_quantity' => 8,
            'reorder_level' => 0,
        ]);
        DB::table('inventories')
            ->where('product_id', $mismatch->product_id)
            ->update(['quantity_in_stock' => 2]);

        $this->actingAs($admin)
            ->get(route('inventory.index', ['low_stock' => 1]))
            ->assertInertia(fn ($page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.id', $low->product_id));

        $this->actingAs($admin)
            ->get(route('inventory.index', ['mismatch' => 1]))
            ->assertInertia(fn ($page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.id', $mismatch->product_id));
    }

    public function test_cancelling_pending_order_restores_stock_once(): void
    {
        $product = Product::factory()->create(['available_quantity' => 3]);
        $order = Order::factory()->create(['order_status' => Order::STATUS_PENDING]);
        OrderItem::factory()->create([
            'order_id' => $order->order_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
            'item_price' => $product->price,
        ]);

        $order->cancel();

        $this->assertSame(Order::STATUS_CANCELLED, $order->fresh()->order_status);
        $this->assertSame(5, $product->fresh()->available_quantity);
        $this->assertSame(5, $product->inventory->fresh()->quantity_in_stock);

        $this->expectException(RuntimeException::class);
        $order->cancel();
    }

    public function test_completed_order_cannot_be_cancelled_for_stock_restoration(): void
    {
        $product = Product::factory()->create(['available_quantity' => 3]);
        $order = Order::factory()->completed()->create();
        OrderItem::factory()->create([
            'order_id' => $order->order_id,
            'product_id' => $product->product_id,
            'quantity' => 2,
            'item_price' => $product->price,
        ]);

        $this->expectException(RuntimeException::class);
        $order->cancel();
    }
}
