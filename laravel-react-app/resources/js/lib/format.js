const pesoFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

/**
 * Format a price such as "1250.00" as "₱1,250.00".
 */
export function formatPrice(price) {
    return pesoFormatter.format(Number(price));
}

/**
 * "1 product", "24 products".
 */
export function formatCount(count, singular, plural = `${singular}s`) {
    return `${count} ${count === 1 ? singular : plural}`;
}
