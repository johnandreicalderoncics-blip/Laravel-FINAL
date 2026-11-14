import Icon from './Icon';

/**
 * A "− 2 +" control. Both buttons are 44px targets and the quantity is
 * announced to screen readers when it changes.
 */
export default function QuantityStepper({
    quantity,
    max,
    productName,
    onChange,
    isBusy = false,
    decreaseLabel = `Decrease quantity of ${productName}`,
    min = 0,
}) {
    const buttonClass =
        'flex size-11 items-center justify-center rounded-full text-ink hover:bg-line active:bg-line disabled:text-ink-muted disabled:opacity-50 disabled:hover:bg-transparent';

    return (
        <div className="inline-flex items-center rounded-full bg-surface" role="group" aria-label={`Quantity of ${productName}`}>
            <button
                type="button"
                className={buttonClass}
                aria-label={decreaseLabel}
                disabled={isBusy || quantity <= min}
                onClick={() => onChange(quantity - 1)}
            >
                <Icon name="minus" className="size-4" />
            </button>
            <span className="min-w-6 text-center font-semibold tabular-nums" aria-live="polite" aria-atomic="true">
                {quantity}
            </span>
            <button
                type="button"
                className={buttonClass}
                aria-label={`Increase quantity of ${productName}`}
                disabled={isBusy || quantity >= max}
                onClick={() => onChange(quantity + 1)}
            >
                <Icon name="plus" className="size-4" />
            </button>
        </div>
    );
}
