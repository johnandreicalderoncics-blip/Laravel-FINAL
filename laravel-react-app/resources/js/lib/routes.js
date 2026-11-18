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
    cartItems: () => '/cart/items',
    cartItem: (productId) => `/cart/items/${productId}`,
};
