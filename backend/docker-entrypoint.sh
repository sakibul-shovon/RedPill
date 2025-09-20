#!/bin/bash
set -e

# Ensure environment variables are set
: "${DB_HOST:?DB_HOST is required}"
: "${DB_PORT:?DB_PORT is required}"
: "${DB_DATABASE:?DB_DATABASE is required}"
: "${DB_USERNAME:?DB_USERNAME is required}"
: "${DB_PASSWORD:?DB_PASSWORD is required}"

# Wait for MySQL to be ready (max 30 tries)
MAX_TRIES=30
i=0
until php -r "new PDO('mysql:host=${DB_HOST};port=${DB_PORT}', '${DB_USERNAME}', '${DB_PASSWORD}');" &> /dev/null; do
  i=$((i+1))
  if [ $i -gt $MAX_TRIES ]; then
    echo "Error: MySQL connection failed after $MAX_TRIES tries"
    exit 1
  fi
  echo "Waiting for MySQL..."
  sleep 3
done

echo "MySQL is ready!"

# ==============================
# Generate Passport keys if missing
# ==============================
if [ ! -f storage/oauth-private.key ] || [ ! -f storage/oauth-public.key ]; then
    echo "Generating Passport keys..."
    php artisan passport:keys --force
fi

# Run migrations safely
php artisan migrate --force

# Optional: run seeder in dev
if [ "$APP_ENV" != "production" ] && [ "$SEED_DB" == "true" ]; then
  php artisan db:seed --force
fi

# Cache configs, routes, and views
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Start Laravel
php artisan serve --host=0.0.0.0 --port=8000
