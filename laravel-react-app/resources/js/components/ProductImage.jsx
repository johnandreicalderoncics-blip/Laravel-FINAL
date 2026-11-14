import Icon from './Icon';

/**
 * A product photo in a square frame. Products without a photo get a
 * placeholder of the same size, so the grid doesn't shift when photos arrive.
 * The image is decorative because the product name is always shown next to it.
 */
export default function ProductImage({ product, isDimmed = false, className = '' }) {
    return (
        <div
            className={`flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-surface text-ink-muted ${className}`}
        >
            {product.imageUrl ? (
                <img
                    src={product.imageUrl}
                    alt=""
                    loading="lazy"
                    className={`size-full object-cover ${isDimmed ? 'opacity-40' : ''}`}
                />
            ) : (
                <Icon name="image" className={`size-10 ${isDimmed ? 'opacity-40' : 'opacity-60'}`} />
            )}
        </div>
    );
}
