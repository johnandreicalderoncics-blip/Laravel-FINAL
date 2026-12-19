#!/usr/bin/env bash
# Runs each time the Render container starts: prepare Laravel, bring the
# database up to date, then start Apache on the port Render gives us.
set -euo pipefail
cd /var/www/html

# Render generates APP_KEY as a random string, but Laravel needs a 32-byte
# key. Derive one from it so the key stays the same on every restart.
if [[ -n "${APP_KEY:-}" && "${APP_KEY}" != base64:* ]]; then
    APP_KEY="base64:$(php -r 'echo base64_encode(hash("sha256", getenv("APP_KEY"), true));')"
    export APP_KEY
fi

export APP_URL="${APP_URL:-${RENDER_EXTERNAL_URL:-http://localhost}}"

php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force

# The seeders skip data that already exists, so this is safe on every start.
if [[ "${SEED_SAMPLE_DATA:-false}" == "true" ]]; then
    php artisan db:seed --force
fi

PORT="${PORT:-10000}"
sed -i "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

chown -R www-data:www-data storage bootstrap/cache
exec apache2-foreground
