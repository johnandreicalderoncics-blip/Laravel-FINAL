import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { e2eDatabasePath, e2eEnvironment } from './environment.js';

/**
 * Runs once before the tests: rebuild the frontend so the tests see the
 * current code, then recreate the test database with the sample data.
 */
export default function globalSetup() {
    const options = { stdio: 'inherit', env: { ...process.env, ...e2eEnvironment } };

    execSync('npm run build', options);

    fs.writeFileSync(e2eDatabasePath, '');
    execSync('php artisan migrate:fresh --seed --force', options);
}
