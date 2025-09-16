#!/bin/bash
set -e

# Wait for MySQL to be ready (optional but safer)
until php -r "new PDO('mysql:host=${DB_HOST};port=${DB_PORT}', '${DB_USERNAME}', '${DB_PASSWORD}');" &> /dev/null; do
  echo "Waiting for MySQL..."
  sleep 2
done

# Run migrations
php artisan migrate --force

# Cache configs & routes
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Start Laravel server
php artisan serve --host=0.0.0.0 --port=8000
