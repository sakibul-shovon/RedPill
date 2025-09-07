import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

function MovieDetails() {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const posterBaseUrl = "https://image.tmdb.org/t/p/w500";

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const res = await api.get(`/films/${id}`);
                setMovie(res.data);
            } catch (err) {
                console.error("Error fetching movie:", err);
                setError("Could not load movie.");
            } finally {
                setLoading(false);
            }
        };

        fetchMovie();
    }, [id]);

    if (loading) return <p style={{ textAlign: "center" }}>Loading movie details…</p>;
    if (error) return <p style={{ color: "red", textAlign: "center" }}>{error}</p>;
    if (!movie) return <p style={{ textAlign: "center" }}>Movie not found.</p>;

    const avgRating = movie.reviews?.length
        ? (movie.reviews.reduce((sum, r) => sum + r.rating, 0) / movie.reviews.length).toFixed(1)
        : "N/A";

    return (
        <div className="max-w-3xl mx-auto mt-10 mb-16 px-4 py-8 bg-white dark:bg-gray-900 rounded-xl shadow-lg">
            <Link to="/" className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-4 inline-block">← Back</Link>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{movie.title || "Untitled"}</h1>


            {/* Poster */}
            {movie.poster_path ? (
                <img
                    src={`${posterBaseUrl}${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full max-w-md mx-auto rounded-lg shadow mb-6"
                    style={{ maxHeight: "420px", objectFit: "cover" }}
                />
            ) : (
                <div className="w-full max-w-md mx-auto h-64 flex items-center justify-center bg-gray-200 dark:bg-gray-800 rounded-lg mb-6 text-gray-500 dark:text-gray-400">
                    [No poster available]
                </div>
            )}

            {/* Basic Info */}
            <div className="flex flex-wrap gap-4 justify-center mb-6">
                <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">
                    Release: {movie.release_date || "Unknown"}
                </span>
                <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm">
                    Runtime: {movie.runtime ? movie.runtime + " min" : "Unknown"}
                </span>
                <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-3 py-1 rounded-full text-sm">
                    Avg Rating: {movie.vote_average || avgRating}
                </span>
            </div>

            <p className="text-gray-800 dark:text-gray-200 mb-6">{movie.overview || "No description available."}</p>

            {/* Genres */}
            {movie.genres?.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2 justify-center">
                    {movie.genres.map(g => (
                        <span key={g.name} className="bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-3 py-1 rounded-full text-xs font-semibold">
                            {g.name}
                        </span>
                    ))}
                </div>
            )}

            {/* Cast & Crew */}
            {movie.people?.length > 0 && (

                <section className="mt-4 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Cast & Crew</h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {movie.people.map(person => (
                            <li key={person.id} className="text-gray-800 dark:text-gray-200">
                                <span className="font-semibold">{person.name}</span>
                                <span className="text-gray-500 dark:text-gray-400"> — {person.pivot.character || person.pivot.job || person.pivot.department}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Videos */}
            {movie.videos?.length > 0 && (
                <section className="mt-4 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Videos</h2>
                    <div className="space-y-4">
                        {movie.videos.map(video => (
                            <div key={video.id} className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                                <p className="text-gray-900 dark:text-white mb-2">{video.name}</p>
                                {video.site === "YouTube" && (
                                    <iframe
                                        width="100%"
                                        height="315"
                                        src={`https://www.youtube.com/embed/${video.key}`}
                                        title={video.name}
                                        frameBorder="0"
                                        allowFullScreen
                                        className="rounded"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Reviews */}
            {movie.reviews?.length > 0 && (
                <section className="mt-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Reviews ({movie.reviews.length})</h2>
                    <div className="space-y-4">
                        {movie.reviews.map(review => (
                            <div
                                key={review.id}
                                className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800"
                            >
                                <p className="font-semibold text-gray-900 dark:text-white">{review.user?.name || "Anonymous"}</p>
                                <p className="text-yellow-600 dark:text-yellow-400">Rating: {review.rating} / 5</p>
                                <p className="text-gray-700 dark:text-gray-300">{review.content || "[No review text]"}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default MovieDetails;
