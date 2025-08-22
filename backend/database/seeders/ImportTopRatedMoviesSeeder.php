<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Film;
use App\Models\Genre;
use App\Models\Person;
use App\Models\Video;
use GuzzleHttp\Client;

class ImportTopRatedMoviesSeeder extends Seeder
{
    public function run(): void
    {
        $client = new Client();
        $apiKey = env('TMDB_API_KEY');
        $totalPages = 5; // 10 pages × 20 movies = top 200
        $imported = [];
        $skipped = [];
        $failed = [];

        for ($page = 1; $page <= $totalPages; $page++) {
            try {
                $response = $client->get("https://api.themoviedb.org/3/movie/top_rated", [
                    'query' => ['api_key' => $apiKey, 'language' => 'en-US', 'page' => $page]
                ]);

                $data = json_decode($response->getBody(), true);
                foreach ($data['results'] as $movieData) {
                    $tmdbId = $movieData['id'];

                    if (Film::where('tmdb_id', $tmdbId)->exists()) {
                        $skipped[] = $tmdbId;
                        continue;
                    }

                    // Fetch full movie details
                    $movieRes = $client->get("https://api.themoviedb.org/3/movie/{$tmdbId}", [
                        'query' => ['api_key' => $apiKey, 'language' => 'en-US']
                    ]);
                    $movie = json_decode($movieRes->getBody(), true);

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

                    // Sync genres
                    foreach ($movie['genres'] as $genreData) {
                        $genre = Genre::firstOrCreate(
                            ['tmdb_id' => $genreData['id']],
                            ['name' => $genreData['name']]
                        );
                        $film->genres()->syncWithoutDetaching([$genre->id]);
                    }

                    // Fetch credits
                    $creditsRes = $client->get("https://api.themoviedb.org/3/movie/{$tmdbId}/credits", [
                        'query' => ['api_key' => $apiKey, 'language' => 'en-US']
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

                    // Fetch videos
                    $videosRes = $client->get("https://api.themoviedb.org/3/movie/{$tmdbId}/videos", [
                        'query' => ['api_key' => $apiKey, 'language' => 'en-US']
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

                    $imported[] = $tmdbId;
                }
            } catch (\Exception $e) {
                $failed[] = [
                    'page' => $page,
                    'error' => $e->getMessage()
                ];
            }
        }

        $this->command->info("Imported: " . count($imported));
        $this->command->info("Skipped: " . count($skipped));
        $this->command->info("Failed: " . count($failed));
    }
}
