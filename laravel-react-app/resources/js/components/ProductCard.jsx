import { Link } from '@inertiajs/react';
import { formatPrice } from '../lib/format';
import { routes } from '../lib/routes';
import { stockNote } from '../lib/stock';
import { useCartItem } from '../lib/useCartItem';
import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';

/**
 * One product in the Shop grid: photo, name, price, stock note and the
 * Add button, which becomes a stepper once the product is in the cart.
 */
export default function ProductCard({ product }) {
    const { quantity, setQuantity, isBusy, error } = useCartItem(product);
    const isOutOfStock = product.availableQuantity === 0;
    const note = stockNote(product);

    return (
        <li className="flex flex-col">
            <Link href={routes.product(product.id)} className="group flex flex-col gap-2 rounded-2xl">
                <ProductImage product={product} isDimmed={isOutOfStock} />
                <span className="line-clamp-2 font-medium group-hover:underline">{product.name}</span>
            </Link>

            <p className="mt-1 tabular-nums">{formatPrice(product.price)}</p>

            {note && !isOutOfStock && <p className="text-sm text-ink-muted">{note}</p>}

            <div className="mt-auto flex min-h-11 items-center justify-end pt-2">
                {isOutOfStock ? (
                    <p className="w-full text-sm font-medium text-ink-muted">Out of stock</p>
                ) : quantity > 0 ? (
                    <QuantityStepper
                        quantity={quantity}
                        max={product.availableQuantity}
                        productName={product.name}
                        isBusy={isBusy}
                        decreaseLabel={
                            quantity === 1 ? `Remove ${product.name} from cart` : `Decrease quantity of ${product.name}`
                        }
                        onChange={(nextQuantity) => setQuantity(nextQuantity)}
                    />
                ) : (
                    <button
                        type="button"
                        className="min-h-11 min-w-16 rounded-full bg-accent px-5 font-semibold text-on-accent hover:brightness-95 active:brightness-90 disabled:opacity-60"
                        aria-label={`Add ${product.name} to cart`}
                        disabled={isBusy}
                        onClick={() => setQuantity(1)}
                    >
                        Add
                    </button>
                )}
            </div>

            {error && (
                <p role="alert" className="mt-1 text-sm text-danger">
                    {error}
                </p>
            )}
        </li>
    );
}
