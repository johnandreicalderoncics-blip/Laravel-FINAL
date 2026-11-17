import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const e2ePort = 8010;

export const e2eDatabasePath = path.join(projectRoot, 'database', 'e2e.sqlite');

/**
 * Environment variables for the test server and the database reset.
 * Real environment variables take priority over .env in Laravel, so these
 * point the app at the throwaway database without changing your .env.
 */
export const e2eEnvironment = {
    APP_ENV: 'local',
    APP_URL: `http://127.0.0.1:${e2ePort}`,
    DB_CONNECTION: 'sqlite',
    DB_DATABASE: e2eDatabasePath,
    DB_URL: '',
    SESSION_DRIVER: 'file',
    CACHE_STORE: 'array',
    QUEUE_CONNECTION: 'sync',
    INERTIA_SSR_ENABLED: 'false',
};
