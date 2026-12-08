<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AuthenticationFoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_guest_can_register_as_a_customer(): void
    {
        $response = $this->post(route('register'), [
            'name' => 'New Customer',
            'email' => 'new@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('shop.index'));
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'new@example.com',
            'role' => User::ROLE_CUSTOMER,
            'status' => User::STATUS_ACTIVE,
        ]);
        $this->assertDatabaseHas('logs', ['action' => 'Registered']);
    }

    public function test_the_registration_page_is_rendered(): void
    {
        $this->get(route('register'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('auth/register'));
    }

    public function test_password_reset_requests_send_only_for_active_accounts(): void
    {
        Notification::fake();
        $active = User::factory()->create(['email' => 'active@example.com']);
        User::factory()->inactive()->create(['email' => 'inactive@example.com']);

        $this->post(route('password.email'), ['email' => $active->email])
            ->assertSessionHas('status');

        Notification::assertSentTo($active, ResetPassword::class);

        $inactive = User::where('email', 'inactive@example.com')->firstOrFail();
        $this->post(route('password.email'), ['email' => $inactive->email])
            ->assertSessionHas('status');

        Notification::assertNotSentTo($inactive, ResetPassword::class);
    }

    public function test_active_users_can_reset_their_password(): void
    {
        $user = User::factory()->create(['email' => 'reset@example.com']);
        $token = Password::createToken($user);

        $this->post(route('password.update'), [
            'token' => $token,
            'email' => $user->email,
            'password' => 'new-password123',
            'password_confirmation' => 'new-password123',
        ])->assertRedirect(route('login'));

        $this->assertTrue(password_verify('new-password123', $user->fresh()->password));
        $this->assertDatabaseHas('logs', ['user_id' => $user->user_id, 'action' => 'Password reset']);
    }

    public function test_role_middleware_blocks_unauthorized_users(): void
    {
        Route::get('/__role-check', fn () => response('ok'))
            ->middleware(['web', 'auth', 'role:admin']);

        $this->actingAs(User::factory()->employee()->create())
            ->get('/__role-check')
            ->assertForbidden();

        $this->actingAs(User::factory()->admin()->create())
            ->get('/__role-check')
            ->assertOk();
    }

    public function test_active_middleware_logs_out_an_inactive_session_user(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $user->update(['status' => User::STATUS_INACTIVE]);

        Route::get('/__active-check', fn () => response('ok'))
            ->middleware(['web', 'auth', 'active']);

        $this->get('/__active-check')
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $this->assertGuest();
    }
}
