<?php

namespace App\Services;

use App\Models\Film;
use App\Models\Genre;
use App\Models\Person;
use App\Models\Video;
use GuzzleHttp\Client;

class MovieImportService
{
    protected string $apiKey;
    protected string $baseUrl;
    protected Client $client;

    public function __construct()
    {
        $this->apiKey = env('TMDB_API_KEY');
        $this->baseUrl = "https://api.themoviedb.org/3";
        $this->client = new Client();
    }

    public function importByTmdbId(int $tmdbId): ?Film
    {
        // Check if already exists
        $film = Film::where('tmdb_id', $tmdbId)->first();
        if ($film) {
            return $film;
        }

        try {
            // 1️⃣ Fetch movie details
            $response = $this->client->get("{$this->baseUrl}/movie/{$tmdbId}", [
                'query' => ['api_key' => $this->apiKey, 'language' => 'en-US']
            ]);
            $movie = json_decode($response->getBody(), true);

            // Create Film
            $film = Film::create([
                'tmdb_id' => $movie['id'],
                'imdb_id' => $movie['imdb_id'] ?? null,
                'title' => $movie['title'],
                'original_title' => $movie['original_title'] ?? null,
                'overview' => $movie['overview'] ?? null,
                'release_date' => $movie['release_date'] ?? null,
                'runtime' => $movie['runtime'] ?? null,
                'vote_average' => $movie['vote_average'] ?? null,
                'vote_count' => $movie['vote_count'] ?? null,
                'popularity' => $movie['popularity'] ?? null,
                'poster_path' => $movie['poster_path'] ?? null,
                'backdrop_path' => $movie['backdrop_path'] ?? null,
            ]);

            // 2️⃣ Sync genres
            foreach ($movie['genres'] as $genreData) {
                $genre = Genre::firstOrCreate(
                    ['tmdb_id' => $genreData['id']],
                    ['name' => $genreData['name']]
                );
                $film->genres()->syncWithoutDetaching([$genre->id]);
            }

            // 3️⃣ Fetch credits
            $creditsRes = $this->client->get("{$this->baseUrl}/movie/{$tmdbId}/credits", [
                'query' => ['api_key' => $this->apiKey, 'language' => 'en-US']
            ]);
            $credits = json_decode($creditsRes->getBody(), true);

            foreach ($credits['cast'] as $cast) {
                $person = Person::firstOrCreate(
                    ['tmdb_id' => $cast['id']],
                    ['name' => $cast['name'], 'profile_path' => $cast['profile_path'] ?? null]
                );
                $film->people()->syncWithoutDetaching([
                    $person->id => [
                        'department' => 'Acting',
                        'job' => 'Cast',
                        'character' => $cast['character'] ?? null
                    ]
                ]);
            }

            foreach ($credits['crew'] as $crew) {
                $person = Person::firstOrCreate(
                    ['tmdb_id' => $crew['id']],
                    ['name' => $crew['name'], 'profile_path' => $crew['profile_path'] ?? null]
                );
                $film->people()->syncWithoutDetaching([
                    $person->id => [
                        'department' => $crew['department'],
                        'job' => $crew['job'],
                        'character' => null
                    ]
                ]);
            }

            // 4️⃣ Fetch videos
            $videosRes = $this->client->get("{$this->baseUrl}/movie/{$tmdbId}/videos", [
                'query' => ['api_key' => $this->apiKey, 'language' => 'en-US']
            ]);
            $videos = json_decode($videosRes->getBody(), true);

            foreach ($videos['results'] as $video) {
                Video::updateOrCreate(
                    ['tmdb_video_id' => $video['id']],
                    [
                        'film_id' => $film->id,
                        'site' => $video['site'] ?? null,
                        'type' => $video['type'] ?? null,
                        'name' => $video['name'] ?? null,
                        'key' => $video['key'] ?? null
                    ]
                );
            }

            return $film;

        } catch (\Exception $e) {
            return null; // or log the error
        }
    }

    
}
