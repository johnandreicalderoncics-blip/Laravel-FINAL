import { Link } from '@inertiajs/react';
import { formatPrice } from '../lib/format';
import { routes } from '../lib/routes';
import { stockNote } from '../lib/stock';
import { useCartItem } from '../lib/useCartItem';
import Icon from './Icon';
import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';

/**
 * One product in the Shop grid: a white card with the photo edge to edge,
 * name, price, stock note and the Add button, which becomes a stepper once
 * the product is in the cart.
 */
export default function ProductCard({ product }) {
    const { quantity, setQuantity, isBusy, error } = useCartItem(product);
    const isOutOfStock = product.availableQuantity === 0;
    const note = stockNote(product);

    return (
        <li className="group/card flex flex-col overflow-hidden rounded-xl border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg hover:shadow-black/10">
            <Link href={routes.product(product.id)} className="group flex flex-col">
                <div className="relative overflow-hidden">
                    <ProductImage
                        product={product}
                        isDimmed={isOutOfStock}
                        className="rounded-none transition-transform duration-300 group-hover/card:scale-105"
                    />
                    {(isOutOfStock || note) && (
                        <span
                            aria-hidden="true"
                            className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isOutOfStock ? 'bg-ink text-card' : 'bg-accent text-on-accent'
                            }`}
                        >
                            {isOutOfStock ? 'Sold out' : 'Low stock'}
                        </span>
                    )}
                </div>
                <span className="line-clamp-2 px-3 pt-2.5 leading-snug font-medium group-hover:underline">{product.name}</span>
            </Link>

            <div className="flex flex-1 flex-col px-3 pb-3">
                {product.category && (
                    <p className="mt-0.5 text-xs font-semibold tracking-wide text-ink-muted uppercase">{product.category}</p>
                )}

                <p className="mt-1.5 text-xl font-black text-accent-ink tabular-nums">{formatPrice(product.price)}</p>

                {note && !isOutOfStock && <p className="text-sm font-semibold text-accent-ink">{note}</p>}

                <div className="mt-auto flex min-h-11 items-center justify-end pt-2">
                    {isOutOfStock ? (
                        <p className="w-full text-sm font-semibold text-ink-muted">Out of stock</p>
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
                            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-5 font-bold text-on-accent hover:brightness-95 active:brightness-90 disabled:opacity-60"
                            aria-label={`Add ${product.name} to cart`}
                            disabled={isBusy}
                            onClick={() => setQuantity(1)}
                        >
                            <Icon name="shopping-cart" className="size-4" />
                            Add to Cart
                        </button>
                    )}
                </div>

                {error && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                        {error}
                    </p>
                )}
            </div>
        </li>
    );
}
