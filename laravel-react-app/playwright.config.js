import { defineConfig, devices } from '@playwright/test';
import { e2eEnvironment, e2ePort } from './tests/e2e/environment.js';

/**
 * Browser tests for the storefront.
 *
 * Playwright starts its own Laravel server on a separate port, backed by a
 * throwaway SQLite database (database/e2e.sqlite) that global-setup.js
 * rebuilds and seeds before every run. Your normal database is never used.
 *
 * The tests share that one database, so they run one at a time.
 */
export default defineConfig({
    testDir: './tests/e2e',
    globalSetup: './tests/e2e/global-setup.js',
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: `http://127.0.0.1:${e2ePort}`,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
        { name: 'phone', use: { ...devices['Pixel 7'] } },
    ],
    webServer: {
        command: `php artisan serve --host=127.0.0.1 --port=${e2ePort}`,
        url: `http://127.0.0.1:${e2ePort}/up`,
        env: e2eEnvironment,
        reuseExistingServer: false,
        timeout: 60_000,
    },
});
