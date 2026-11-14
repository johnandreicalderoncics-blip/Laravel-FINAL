import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { routes } from './routes';

/**
 * Read and change the quantity of one product in the current user's cart.
 *
 * The quantity comes from the shared `cart` prop, so every card and page
 * stays in step after a change. Guests are sent to the login page by the
 * server and returned to the page they were on.
 */
export function useCartItem(product) {
    const { cart } = usePage().props;
    const quantity = cart.quantities[product.id] ?? 0;
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState(null);

    function send(method, url, data, onSuccess) {
        setError(null);

        router[method](url, data, {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setIsBusy(true),
            onFinish: () => setIsBusy(false),
            onError: (errors) => setError(errors.quantity ?? errors.product_id ?? 'Couldn’t update the cart. Try again.'),
            onSuccess,
        });
    }

    /**
     * Set the cart to exactly `nextQuantity`; 0 removes the product.
     */
    function setQuantity(nextQuantity, onSuccess) {
        if (nextQuantity <= 0) {
            send('delete', routes.cartItem(product.id), {}, onSuccess);
        } else if (quantity === 0) {
            send('post', routes.cartItems(), { product_id: product.id, quantity: nextQuantity }, onSuccess);
        } else {
            send('patch', routes.cartItem(product.id), { quantity: nextQuantity }, onSuccess);
        }
    }

    return { quantity, setQuantity, isBusy, error };
}
