<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->limit(100, '')->toString();
        $role = $request->string('role')->toString();
        $status = $request->string('status')->toString();

        $users = User::query()
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search) {
                $query->whereLike('name', '%'.$search.'%')
                    ->orWhereLike('email', '%'.$search.'%');
            }))
            ->when(in_array($role, User::ROLES, true), fn ($query) => $query->where('role', $role))
            ->when(in_array($status, User::STATUSES, true), fn ($query) => $query->where('status', $status))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => in_array($role, User::ROLES, true) ? $role : '',
                'status' => in_array($status, User::STATUSES, true) ? $status : '',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(User::ROLES)],
            'status' => ['required', Rule::in(User::STATUSES)],
            'phone_number' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:1000'],
        ]);

        $user = User::create($validated);
        ActivityLog::record($request->user(), "Created user {$user->email}");

        return back()->with('status', 'User created.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->user_id, 'user_id'),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'role' => ['sometimes', 'required', Rule::in(User::ROLES)],
            'status' => ['sometimes', 'required', Rule::in(User::STATUSES)],
            'phone_number' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->guardLastActiveAdmin($user, $validated);

        if (array_key_exists('password', $validated) && $validated['password'] === null) {
            unset($validated['password']);
        }

        $user->update($validated);

        $changes = [];
        if (isset($validated['role'])) {
            $changes[] = "role changed to {$validated['role']}";
        }
        if (isset($validated['status'])) {
            $changes[] = "status changed to {$validated['status']}";
        }
        if (isset($validated['name']) || isset($validated['email'])) {
            $changes[] = 'profile updated';
        }
        if (isset($validated['password'])) {
            $changes[] = 'password reset';
        }

        ActivityLog::record($request->user(), 'Updated user '.$user->email.' '.implode(', ', $changes));

        return back()->with('status', 'User updated.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user()->is($user)) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete the account that is currently signed in.',
            ]);
        }

        if ($user->orders()->whereIn('order_status', [Order::STATUS_PENDING, Order::STATUS_PROCESSING])->exists()) {
            throw ValidationException::withMessages([
                'user' => 'This user has pending or processing orders and cannot be deleted. Resolve or cancel them first.',
            ]);
        }

        if ($user->isAdmin() && $user->isActive()
            && User::query()->where('role', User::ROLE_ADMIN)->where('status', User::STATUS_ACTIVE)->count() <= 1) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete the last active administrator.',
            ]);
        }

        $email = $user->email;
        $user->delete();
        ActivityLog::record($request->user(), "Deleted user {$email}");

        return back()->with('status', 'User deleted.');
    }

    private function guardLastActiveAdmin(User $user, array $validated): void
    {
        $willRemainAdmin = ($validated['role'] ?? $user->role) === User::ROLE_ADMIN;
        $willRemainActive = ($validated['status'] ?? $user->status) === User::STATUS_ACTIVE;

        if (! ($user->isAdmin() && $user->isActive() && (! $willRemainAdmin || ! $willRemainActive))) {
            return;
        }

        $activeAdminCount = User::query()
            ->where('role', User::ROLE_ADMIN)
            ->where('status', User::STATUS_ACTIVE)
            ->count();

        if ($activeAdminCount <= 1) {
            throw ValidationException::withMessages([
                'status' => 'At least one active administrator is required.',
            ]);
        }
    }
}
