import { expect, test } from '@playwright/test';

/**
 * Log in with a seeded customer account (see database/seeders/UserSeeder.php).
 */
async function logIn(page, email = 'customer2@example.com') {
    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('password');
    await page.getByRole('button', { name: 'Log In' }).click();
    await expect(page.getByRole('button', { name: 'Log Out' })).toBeVisible();
}

test('guests see the shop with active products only', async ({ page }) => {
    await page.goto('/shop');

    await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible();
    await expect(page.getByText('12 products')).toBeVisible();
    await expect(page.getByText('Baseball Cap')).toHaveCount(0);
});

test('search narrows the list and shows an empty state', async ({ page }) => {
    await page.goto('/shop');

    await page.getByLabel('Search products').fill('mug');
    await expect(page.getByText('1 product', { exact: true })).toBeVisible();
    await expect(page.getByText('Ceramic Coffee Mug')).toBeVisible();
    await expect(page).toHaveURL(/q=mug/);

    await page.getByLabel('Search products').fill('zzz');
    await expect(page.getByRole('heading', { name: 'No results for “zzz”' })).toBeVisible();

    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(page.getByText('12 products')).toBeVisible();
});

test('a sold-out product cannot be added', async ({ page }) => {
    await page.goto('/shop');

    await expect(page.getByRole('button', { name: 'Add Bluetooth Earbuds to cart' })).toHaveCount(0);
    await expect(page.getByRole('listitem').filter({ hasText: 'Bluetooth Earbuds' })).toContainText('Out of stock');
});

test('a guest who taps Add is asked to log in', async ({ page }) => {
    await page.goto('/shop');
    await page.getByRole('button', { name: 'Add Wireless Mouse to cart' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Log In' })).toBeVisible();
});

test('a customer adds a product and the cart count follows', async ({ page }) => {
    await logIn(page);
    const cartCount = page.getByLabel(/items? in cart/);
    const startingCount = Number((await cartCount.getAttribute('aria-label')).match(/\d+/)[0]);

    await page.getByRole('button', { name: 'Add Wireless Mouse to cart' }).click();
    await expect(page.getByRole('button', { name: 'Increase quantity of Wireless Mouse' })).toBeVisible();
    await expect(cartCount).toHaveAttribute('aria-label', new RegExp(`^${startingCount + 1} items? in cart`));

    await page.getByRole('button', { name: 'Increase quantity of Wireless Mouse' }).click();
    await expect(cartCount).toHaveAttribute('aria-label', new RegExp(`^${startingCount + 2} items? in cart`));

    // Put the cart back the way it was, so the next browser project starts clean.
    await page.getByRole('button', { name: 'Decrease quantity of Wireless Mouse' }).click();
    await page.getByRole('button', { name: 'Remove Wireless Mouse from cart' }).click();
    await expect(page.getByRole('button', { name: 'Add Wireless Mouse to cart' })).toBeVisible();
    await expect(cartCount).toHaveAttribute('aria-label', new RegExp(`^${startingCount} items? in cart`));
});

test('the product page adds the chosen quantity', async ({ page }) => {
    await logIn(page);
    await page.goto('/shop');
    await page.getByRole('link', { name: 'Desk Organizer' }).click();

    await expect(page.getByRole('heading', { name: 'Desk Organizer' })).toBeVisible();
    await page.getByRole('button', { name: 'Increase quantity of Desk Organizer' }).click();
    await page.getByRole('button', { name: 'Add to Cart' }).click();

    await expect(page.getByRole('status').filter({ hasText: 'Added to cart' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update Cart' })).toBeVisible();

    // Clean up through the shop's stepper.
    await page.goto('/shop');
    await page.getByRole('button', { name: 'Decrease quantity of Desk Organizer' }).click();
    await page.getByRole('button', { name: 'Remove Desk Organizer from cart' }).click();
    await expect(page.getByRole('button', { name: 'Add Desk Organizer to cart' })).toBeVisible();
});

test('a price filter narrows the list and can be removed', async ({ page }) => {
    await page.goto('/shop');

    const filters = page.getByRole('group', { name: 'Price' }).filter({ visible: true });
    if ((await filters.count()) === 0) {
        await page.getByText('Filters', { exact: true }).filter({ visible: true }).click();
    }
    await page.getByRole('button', { name: 'Under ₱500' }).filter({ visible: true }).click();

    await expect(page).toHaveURL(/max_price=500/);
    await expect(page.getByText('12 products')).toHaveCount(0);

    await page.getByRole('button', { name: /Remove filter: Up to/ }).click();
    await expect(page.getByText('12 products')).toBeVisible();
});
