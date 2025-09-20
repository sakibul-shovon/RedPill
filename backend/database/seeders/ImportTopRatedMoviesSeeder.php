<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Film;
use App\Models\Genre;
use App\Models\Person;
use App\Models\Video;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Support\Facades\DB;

class ImportTopRatedMoviesSeeder extends Seeder
{
    public function run(): void
    {
        $client = new Client(['timeout' => 30, 'verify' => false]);
        $apiKey = env('TMDB_API_KEY');
        
        if (!$apiKey) {
            return;
        }
        
        $totalPages = 5;
        $imported = [];
        $skipped = [];
        $failed = [];

        for ($page = 1; $page <= $totalPages; $page++) {
            try {
                $response = $client->get("https://api.themoviedb.org/3/movie/top_rated", [
                    'query' => [
                        'api_key' => $apiKey, 
                        'language' => 'en-US', 
                        'page' => $page
                    ]
                ]);

                $data = json_decode($response->getBody(), true);
                
                foreach ($data['results'] as $index => $movieData) {
                    $tmdbId = $movieData['id'];
                    $title = $movieData['title'];
                    
                    try {
                        if (Film::where('tmdb_id', $tmdbId)->exists()) {
                            $skipped[] = $tmdbId;
                            continue;
                        }

                        DB::beginTransaction();

                        try {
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

                            if (isset($movie['genres']) && is_array($movie['genres'])) {
                                foreach ($movie['genres'] as $genreData) {
                                    $genre = Genre::firstOrCreate(
                                        ['tmdb_id' => $genreData['id']],
                                        ['name' => $genreData['name']]
                                    );
                                    $film->genres()->syncWithoutDetaching([$genre->id]);
                                }
                            }

                            $creditsRes = $client->get("https://api.themoviedb.org/3/movie/{$tmdbId}/credits", [
                                'query' => ['api_key' => $apiKey, 'language' => 'en-US']
                            ]);
                            $credits = json_decode($creditsRes->getBody(), true);

                            if (isset($credits['cast']) && is_array($credits['cast'])) {
                                $castCount = min(count($credits['cast']), 10);
                                for ($i = 0; $i < $castCount; $i++) {
                                    $cast = $credits['cast'][$i];
                                    $person = Person::firstOrCreate(
                                        ['tmdb_id' => $cast['id']],
                                        [
                                            'name' => $cast['name'], 
                                            'profile_path' => $cast['profile_path'] ?? null
                                        ]
                                    );
                                    $film->people()->syncWithoutDetaching([
                                        $person->id => [
                                            'department' => 'Acting',
                                            'job' => 'Cast',
                                            'character' => $cast['character'] ?? null
                                        ]
                                    ]);
                                }
                            }

                            if (isset($credits['crew']) && is_array($credits['crew'])) {
                                $keyCrew = array_filter($credits['crew'], function($crew) {
                                    return in_array($crew['job'], ['Director', 'Producer', 'Executive Producer', 'Writer', 'Screenplay']);
                                });

                                foreach ($keyCrew as $crew) {
                                    $person = Person::firstOrCreate(
                                        ['tmdb_id' => $crew['id']],
                                        [
                                            'name' => $crew['name'], 
                                            'profile_path' => $crew['profile_path'] ?? null
                                        ]
                                    );
                                    $film->people()->syncWithoutDetaching([
                                        $person->id => [
                                            'department' => $crew['department'],
                                            'job' => $crew['job'],
                                            'character' => null
                                        ]
                                    ]);
                                }
                            }

                            $videosRes = $client->get("https://api.themoviedb.org/3/movie/{$tmdbId}/videos", [
                                'query' => ['api_key' => $apiKey, 'language' => 'en-US']
                            ]);
                            $videos = json_decode($videosRes->getBody(), true);

                            if (isset($videos['results']) && is_array($videos['results'])) {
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
                            }

                            DB::commit();
                            $imported[] = $tmdbId;
                            usleep(250000);

                        } catch (\Exception $e) {
                            DB::rollback();
                            throw $e;
                        }

                    } catch (\Exception $e) {
                        $failed[] = [
                            'movie' => $title,
                            'tmdb_id' => $tmdbId,
                            'error' => $e->getMessage(),
                        ];
                    }
                }
                
            } catch (RequestException $e) {
                $failed[] = [
                    'page' => $page,
                    'error' => 'HTTP Request failed: ' . $e->getMessage(),
                    'status_code' => $e->hasResponse() ? $e->getResponse()->getStatusCode() : 'N/A'
                ];
            } catch (\Exception $e) {
                $failed[] = [
                    'page' => $page,
                    'error' => 'Unexpected error: ' . $e->getMessage(),
                ];
            }
        }

        $this->command->info("Imported: " . count($imported));
        $this->command->info("Skipped: " . count($skipped));
        $this->command->info("Failed: " . count($failed));
    }
}
