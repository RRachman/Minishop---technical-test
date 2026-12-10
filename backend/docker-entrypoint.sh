#!/usr/bin/env sh
set -e

mkdir -p database storage/framework/cache storage/framework/sessions storage/framework/views storage/logs

if [ ! -f database/database.sqlite ]; then
    touch database/database.sqlite
fi

php artisan migrate --force

# Seed initial products only when the products table is empty
PRODUCT_COUNT=$(php -r "require 'vendor/autoload.php'; \$app = require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\Product::count();" 2>/dev/null || echo "0")
if [ "$PRODUCT_COUNT" = "0" ]; then
    php artisan db:seed --force
fi

php artisan config:cache
php artisan route:cache

exec php -S "0.0.0.0:${PORT:-8000}" -t public
