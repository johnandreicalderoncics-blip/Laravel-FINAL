<?php

namespace App\Http\Middleware;

use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => fn (): ?array => $request->user()?->only('user_id', 'name', 'role'),
            ],
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],
            'cart' => fn (): array => $this->cartSummary($request->user()),
        ];
    }

    /**
     * The quantity of each product in the user's cart, keyed by product id,
     * so every page can show a stepper instead of an Add button.
     *
     * @return array{count: int, quantities: array<int, int>}
     */
    private function cartSummary(?User $user): array
    {
        $quantities = $user?->cartItems()
            ->whereHas('product', fn ($query) => $query
                ->where('status', Product::STATUS_ACTIVE)
                ->where('available_quantity', '>', 0))
            ->pluck('quantity', 'product_id') ?? collect();

        return [
            'count' => (int) $quantities->sum(),
            'quantities' => (object) $quantities->all(),
        ];
    }
}
