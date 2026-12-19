<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegistrationController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CartItemController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\ManagedProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductImageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingController::class)->name('home');
Route::get('/shop', [ShopController::class, 'index'])->name('shop.index');
Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show');
Route::get('/products/{product}/image', [ProductImageController::class, 'show'])->name('products.image');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/register', [RegistrationController::class, 'create'])->name('register');
    Route::post('/register', [RegistrationController::class, 'store'])->middleware('throttle:5,1');
    Route::get('/forgot-password', [PasswordResetController::class, 'request'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'email'])->middleware('throttle:6,1')->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'reset'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'update'])->name('password.update');
});

Route::middleware(['auth', 'active'])->group(function (): void {
    Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');

    Route::post('/cart/items', [CartItemController::class, 'store'])->name('cart.items.store');
    Route::patch('/cart/items/{product}', [CartItemController::class, 'update'])->name('cart.items.update');
    Route::delete('/cart/items/{product}', [CartItemController::class, 'destroy'])->name('cart.items.destroy');
    Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
    Route::delete('/cart/unavailable', [CartController::class, 'clearUnavailable'])->name('cart.unavailable.clear');
    Route::get('/checkout', [CheckoutController::class, 'create'])->name('checkout.create');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::patch('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password.update');

    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
    Route::middleware('role:admin,employee')->patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.status.update');

    Route::middleware('role:admin')->prefix('admin')->group(function (): void {
        Route::get('/users', [AdminUserController::class, 'index'])->name('admin.users.index');
        Route::post('/users', [AdminUserController::class, 'store'])->name('admin.users.store');
        Route::patch('/users/{user}', [AdminUserController::class, 'update'])->name('admin.users.update');
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])->name('admin.users.destroy');
    });

    Route::middleware('role:admin')->get('/users', [AdminUserController::class, 'index'])->name('users.index');

    Route::middleware('role:admin,employee')->prefix('catalog')->group(function (): void {
        Route::get('/', [CatalogController::class, 'index'])->name('catalog.index');
        Route::post('/products', [ManagedProductController::class, 'store'])->name('catalog.products.store');
        Route::patch('/products/{product}', [ManagedProductController::class, 'update'])->name('catalog.products.update');
        Route::post('/products/{product}/archive', [ManagedProductController::class, 'archive'])->name('catalog.products.archive');
        Route::post('/products/{product}/restore', [ManagedProductController::class, 'restore'])->name('catalog.products.restore');
        Route::delete('/products/{product}', [ManagedProductController::class, 'destroy'])->name('catalog.products.destroy');
        Route::post('/categories', [CategoryController::class, 'store'])->name('catalog.categories.store');
        Route::patch('/categories/{category}', [CategoryController::class, 'update'])->name('catalog.categories.update');
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('catalog.categories.destroy');
    });

    Route::middleware('role:admin,employee')->prefix('inventory')->group(function (): void {
        Route::get('/', [InventoryController::class, 'index'])->name('inventory.index');
        Route::patch('/{product}', [InventoryController::class, 'update'])->name('inventory.update');
    });

    Route::middleware('role:admin,employee')->prefix('reports')->group(function (): void {
        Route::get('/', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/export', [ReportController::class, 'export'])->name('reports.export');
    });

    Route::middleware('role:admin')->prefix('logs')->group(function (): void {
        Route::get('/', [ActivityLogController::class, 'index'])->name('logs.index');
    });
});
