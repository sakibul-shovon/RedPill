# 1. Base PHP image
FROM php:8.2-fpm

# 2. Set working directory
WORKDIR /var/www/html

# 3. Install system dependencies
RUN apt-get update && apt-get install -y \
    git unzip libzip-dev libonig-dev libpng-dev libpq-dev curl zip openssl \
    && docker-php-ext-install pdo pdo_mysql zip mbstring gd \
    && rm -rf /var/lib/apt/lists/*

# 4. Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# 5. Copy project files
COPY . .

# 6. Copy SSL certs
COPY storage/app/certs/ storage/app/certs/

# 7. Set permissions
RUN chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# 8. Install PHP dependencies
RUN composer install --optimize-autoloader --no-dev --no-interaction \
    && composer clear-cache

# 9. Entrypoint
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# 10. Expose port
EXPOSE 8000

# 11. Run entrypoint
ENTRYPOINT ["docker-entrypoint.sh"]