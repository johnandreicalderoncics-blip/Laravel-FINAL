<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PhaseTwoTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_view_and_update_profile(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk();

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Updated Name',
                'phone_number' => '09171234567',
                'address' => 'Updated Address',
                'role' => User::ROLE_ADMIN,
                'status' => User::STATUS_INACTIVE,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'user_id' => $user->user_id,
            'name' => 'Updated Name',
            'phone_number' => '09171234567',
            'address' => 'Updated Address',
            'role' => User::ROLE_CUSTOMER,
            'status' => User::STATUS_ACTIVE,
        ]);
        $this->assertDatabaseHas('logs', [
            'user_id' => $user->user_id,
            'action' => 'Updated profile',
        ]);
    }

    public function test_customer_must_use_current_password_to_change_password(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('profile.password.update'), [
                'current_password' => 'wrong',
                'password' => 'new-password123',
                'password_confirmation' => 'new-password123',
            ])
            ->assertSessionHasErrors('current_password');

        $this->actingAs($user)
            ->patch(route('profile.password.update'), [
                'current_password' => 'password',
                'password' => 'new-password123',
                'password_confirmation' => 'new-password123',
            ])
            ->assertRedirect();

        $this->assertTrue(Hash::check('new-password123', $user->fresh()->password));
        $this->assertDatabaseHas('logs', [
            'user_id' => $user->user_id,
            'action' => 'Changed password',
        ]);
    }

    public function test_employee_cannot_access_admin_user_management(): void
    {
        $this->actingAs(User::factory()->employee()->create())
            ->get(route('admin.users.index'))
            ->assertForbidden();
    }

    public function test_admin_can_create_and_update_employee_accounts(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Test Employee',
                'email' => 'employee@example.com',
                'password' => 'password123',
                'role' => User::ROLE_EMPLOYEE,
                'status' => User::STATUS_ACTIVE,
            ])
            ->assertRedirect();

        $employee = User::where('email', 'employee@example.com')->firstOrFail();

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $employee), [
                'role' => User::ROLE_CUSTOMER,
                'status' => User::STATUS_INACTIVE,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'user_id' => $employee->user_id,
            'role' => User::ROLE_CUSTOMER,
            'status' => User::STATUS_INACTIVE,
        ]);
    }

    public function test_admin_cannot_delete_user_with_order_history(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Order::factory()->create(['user_id' => $customer->user_id]);
        Order::factory()->state(['order_status' => Order::STATUS_PROCESSING])->create([
            'user_id' => $customer->user_id,
        ]);

        $this->actingAs($admin)
            ->from(route('admin.users.index'))
            ->followingRedirects()
            ->delete(route('admin.users.destroy', $customer))
            ->assertInertia(fn ($page) => $page->where(
                'errors.user',
                'This user has pending or processing orders and cannot be deleted. Resolve or cancel them first.',
            ));

        $this->assertDatabaseHas('users', ['user_id' => $customer->user_id]);
    }

    public function test_admin_can_delete_user_with_completed_or_cancelled_orders_and_preserve_order_history(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $completed = Order::factory()->completed()->create(['user_id' => $customer->user_id]);
        $cancelled = Order::factory()->cancelled()->create(['user_id' => $customer->user_id]);

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $customer))
            ->assertRedirect();

        $this->assertDatabaseMissing('users', ['user_id' => $customer->user_id]);
        $this->assertDatabaseHas('orders', [
            'order_id' => $completed->order_id,
            'order_status' => Order::STATUS_COMPLETED,
            'user_id' => null,
        ]);
        $this->assertDatabaseHas('orders', [
            'order_id' => $cancelled->order_id,
            'order_status' => Order::STATUS_CANCELLED,
            'user_id' => null,
        ]);

        $this->actingAs($admin)
            ->get(route('orders.show', $completed))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('order.customer.name', 'Deleted user')
                ->where('order.customer.email', null));

        $this->actingAs($admin)
            ->get(route('reports.index'))
            ->assertInertia(fn ($page) => $page
                ->where('completedOrders.data.0.customer', 'Deleted user'));
    }

    public function test_admin_can_delete_user_with_activity_history_and_preserve_logs(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->create();
        $log = ActivityLog::record($user, 'Signed in');

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $user))
            ->assertRedirect();

        $this->assertDatabaseMissing('users', ['user_id' => $user->user_id]);
        $this->assertDatabaseHas('logs', [
            'log_id' => $log->log_id,
            'user_id' => null,
            'action' => 'Signed in',
        ]);

        $this->actingAs($admin)
            ->get(route('logs.index', ['action' => 'Signed in']))
            ->assertInertia(fn ($page) => $page
                ->where('logs.data.0.userName', 'Deleted user')
                ->where('logs.data.0.userId', null));
    }

    public function test_admin_cannot_remove_the_last_active_admin(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $admin), [
                'status' => User::STATUS_INACTIVE,
            ])
            ->assertSessionHasErrors('status');

        $this->assertDatabaseHas('users', [
            'user_id' => $admin->user_id,
            'status' => User::STATUS_ACTIVE,
        ]);
    }

    public function test_admin_can_delete_unused_user(): void
    {
        $admin = User::factory()->admin()->create();
        $unused = User::factory()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $unused))
            ->assertRedirect();

        $this->assertDatabaseMissing('users', ['user_id' => $unused->user_id]);
    }

    public function test_admin_cannot_delete_the_account_they_are_using(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $admin))
            ->assertSessionHasErrors('user');

        $this->assertDatabaseHas('users', ['user_id' => $admin->user_id]);
    }

    public function test_admin_can_edit_all_supported_user_fields(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->employee()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $target), [
                'name' => 'Edited Employee',
                'email' => 'edited@example.com',
                'password' => 'new-password123',
                'role' => User::ROLE_CUSTOMER,
                'status' => User::STATUS_INACTIVE,
                'phone_number' => '09171234567',
                'address' => 'Edited Address',
            ])
            ->assertRedirect();

        $target->refresh();
        $this->assertSame('Edited Employee', $target->name);
        $this->assertSame('edited@example.com', $target->email);
        $this->assertSame(User::ROLE_CUSTOMER, $target->role);
        $this->assertSame(User::STATUS_INACTIVE, $target->status);
        $this->assertSame('09171234567', $target->phone_number);
        $this->assertSame('Edited Address', $target->address);
        $this->assertTrue(Hash::check('new-password123', $target->password));
    }
}
