/**
 * Whether customers should be told that a product is running low.
 *
 * `product` has `availableQuantity` (units left) and `reorderLevel` (the
 * staff's restock threshold, which can be high: 30 for notebooks in the
 * sample data). Out-of-stock products never reach this function.
 */
export function isRunningLow(product) {
    // TODO(human): decide when "Only {n} left" is shown to customers.
    return false;
}

/**
 * The stock note shown under a product's price, or null when stock is fine.
 */
export function stockNote(product) {
    if (product.availableQuantity === 0) {
        return 'Out of stock';
    }

    if (isRunningLow(product)) {
        return `Only ${product.availableQuantity} left`;
    }

    return null;
}
