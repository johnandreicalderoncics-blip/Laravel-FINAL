<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseEightTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_headers_are_added_to_responses(): void
    {
        $response = $this->get('/');

        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_inactive_user_cannot_keep_an_authenticated_session(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['last_activity' => now()->timestamp])
            ->get(route('profile.edit'))
            ->assertOk();

        $user->update(['status' => User::STATUS_INACTIVE]);

        $this->get(route('profile.edit'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $this->assertGuest();
    }

    public function test_idle_session_expires_after_configured_lifetime(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession([
                'last_activity' => now()->timestamp - (config('session.lifetime') * 60) - 1,
            ])
            ->get(route('profile.edit'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $this->assertGuest();
    }

    public function test_profile_updates_cannot_change_role_or_status(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Safe Profile Name',
                'phone_number' => '09171234567',
                'address' => 'Test Address',
                'role' => User::ROLE_ADMIN,
                'status' => User::STATUS_INACTIVE,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'user_id' => $user->user_id,
            'name' => 'Safe Profile Name',
            'role' => User::ROLE_CUSTOMER,
            'status' => User::STATUS_ACTIVE,
        ]);
    }

    public function test_missing_order_uses_not_found_response(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->get('/orders/999999')
            ->assertNotFound();
    }

    public function test_employee_cannot_access_admin_only_users_or_logs(): void
    {
        $employee = User::factory()->employee()->create();

        $this->actingAs($employee)
            ->get(route('admin.users.index'))
            ->assertForbidden();

        $this->actingAs($employee)
            ->get(route('logs.index'))
            ->assertForbidden();
    }

    public function test_customer_cannot_access_another_customer_order(): void
    {
        $customer = User::factory()->create();
        $other = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $other->user_id]);

        $this->actingAs($customer)
            ->get(route('orders.show', $order))
            ->assertNotFound();
    }

    public function test_login_throttles_repeated_failed_attempts(): void
    {
        for ($attempt = 0; $attempt < 11; $attempt++) {
            $response = $this->post(route('login'), [
                'email' => 'unknown@example.com',
                'password' => 'wrong-password',
            ]);
        }

        $response->assertTooManyRequests();
    }
}
