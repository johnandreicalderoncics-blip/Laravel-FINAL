/**
 * URL builders for the routes in routes/web.php.
 * Keep the two files in step when a path changes.
 */
export const routes = {
    home: () => '/',
    shop: () => '/shop',
    product: (productId) => `/products/${productId}`,
    login: () => '/login',
    logout: () => '/logout',
    register: () => '/register',
    forgotPassword: () => '/forgot-password',
    profile: () => '/profile',
    profilePassword: () => '/profile/password',
    adminUsers: () => '/admin/users',
    catalog: () => '/catalog',
    inventory: () => '/inventory',
    cart: () => '/cart',
    checkout: () => '/checkout',
    orders: () => '/orders',
    order: (orderId) => `/orders/${orderId}`,
    reports: () => '/reports',
    reportsExport: () => '/reports/export',
    logs: () => '/logs',
    cartItems: () => '/cart/items',
    cartItem: (productId) => `/cart/items/${productId}`,
};
