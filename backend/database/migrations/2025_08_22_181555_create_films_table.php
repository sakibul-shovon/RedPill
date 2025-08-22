<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('films', function (Blueprint $table) {
            $table->id();
            
            // TMDb & IMDb IDs
            $table->bigInteger('tmdb_id')->unique();       // unique TMDb ID
            $table->string('imdb_id')->nullable()->index(); // index for IMDb ID lookups

            // Titles
            $table->string('title')->index();              // searchable
            $table->string('original_title')->nullable();

            // Content
            $table->text('overview')->nullable();

            // Dates & Runtime
            $table->date('release_date')->nullable()->index(); // index for filtering by release date
            $table->integer('runtime')->nullable();

            // Ratings & Popularity
            $table->decimal('vote_average', 3, 1)->nullable()->index(); // index for sorting/filtering
            $table->integer('vote_count')->nullable();
            $table->decimal('popularity', 8, 2)->nullable()->index();  // index for sorting/filtering

            // Media
            $table->string('poster_path')->nullable();
            $table->string('backdrop_path')->nullable();

            $table->timestamps();

            // Optional composite index for common queries
            $table->index(['release_date', 'popularity']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('films');
    }
};
