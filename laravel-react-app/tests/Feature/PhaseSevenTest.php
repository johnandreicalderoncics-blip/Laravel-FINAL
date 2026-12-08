<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseSevenTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_open_reports_but_customer_cannot(): void
    {
        $this->actingAs(User::factory()->employee()->create())
            ->get(route('reports.index'))
            ->assertOk();

        $this->actingAs(User::factory()->create())
            ->get(route('reports.index'))
            ->assertForbidden();
    }

    public function test_reports_include_only_completed_sales_in_period(): void
    {
        $employee = User::factory()->employee()->create();

        Order::factory()->completed()->create([
            'total_price' => 125.50,
            'order_date' => '2026-11-10',
        ]);
        Order::factory()->create([
            'total_price' => 999,
            'order_date' => '2026-11-10',
        ]);
        Order::factory()->cancelled()->create([
            'total_price' => 999,
            'order_date' => '2026-11-10',
        ]);

        $this->actingAs($employee)
            ->get(route('reports.index', ['from' => '2026-11-01', 'to' => '2026-11-30']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('sales.periodTotal', 125.5)
                ->has('completedOrders.data', 1)
                ->where('completedOrders.data.0.total', 125.5));
    }

    public function test_reports_include_best_sellers_from_completed_orders(): void
    {
        $employee = User::factory()->employee()->create();
        $completed = Order::factory()->completed()->create();
        $pending = Order::factory()->create();
        $mug = Product::factory()->create(['product_name' => 'Mug']);
        $mouse = Product::factory()->create(['product_name' => 'Mouse']);

        OrderItem::factory()->create([
            'order_id' => $completed->order_id,
            'product_id' => $mug->product_id,
            'quantity' => 5,
            'item_price' => 20,
        ]);
        OrderItem::factory()->create([
            'order_id' => $completed->order_id,
            'product_id' => $mouse->product_id,
            'quantity' => 2,
            'item_price' => 100,
        ]);
        OrderItem::factory()->create([
            'order_id' => $pending->order_id,
            'product_id' => $mouse->product_id,
            'quantity' => 50,
            'item_price' => 100,
        ]);

        $this->actingAs($employee)
            ->get(route('reports.index'))
            ->assertInertia(fn ($page) => $page
                ->where('sales.bestSellers.0.name', 'Mug')
                ->where('sales.bestSellers.0.unitsSold', 5));
    }

    public function test_only_admin_can_view_activity_logs(): void
    {
        $admin = User::factory()->admin()->create();
        $employee = User::factory()->employee()->create();
        ActivityLog::record($employee, 'Updated product Test');

        $this->actingAs($employee)
            ->get(route('logs.index'))
            ->assertForbidden();

        $this->actingAs($admin)
            ->get(route('logs.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('logs.data', 1)
                ->where('logs.data.0.action', 'Updated product Test'));
    }

    public function test_activity_logs_can_be_filtered_by_user_action_and_date(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->employee()->create(['name' => 'Target Employee']);
        ActivityLog::create([
            'user_id' => $target->user_id,
            'action' => 'Restocked Mug',
            'timestamp' => '2026-11-10 10:00:00',
        ]);
        ActivityLog::create([
            'user_id' => $target->user_id,
            'action' => 'Logged out',
            'timestamp' => '2026-12-10 10:00:00',
        ]);

        $this->actingAs($admin)
            ->get(route('logs.index', [
                'user' => $target->user_id,
                'action' => 'Restocked',
                'from' => '2026-11-01',
                'to' => '2026-11-30',
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('logs.data', 1)
                ->where('logs.data.0.action', 'Restocked Mug'));
    }

    public function test_employee_cannot_access_admin_users_or_logs(): void
    {
        $employee = User::factory()->employee()->create();

        $this->actingAs($employee)
            ->get(route('admin.users.index'))
            ->assertForbidden();

        $this->actingAs($employee)
            ->get(route('logs.index'))
            ->assertForbidden();
    }

    public function test_employee_can_export_completed_sales_as_csv(): void
    {
        $employee = User::factory()->employee()->create();
        Order::factory()->completed()->create([
            'total_price' => 125.50,
            'order_date' => '2026-11-10',
        ]);
        Order::factory()->create([
            'total_price' => 999,
            'order_date' => '2026-11-10',
        ]);

        $response = $this->actingAs($employee)
            ->get(route('reports.export', [
                'from' => '2026-11-01',
                'to' => '2026-11-30',
            ]));

        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=utf-8');
        $response->assertDownload();
    }
}
