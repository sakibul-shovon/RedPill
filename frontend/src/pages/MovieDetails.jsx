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
        <div style={{ maxWidth: "800px", margin: "2rem auto", textAlign: "center" }}>
            <Link to="/">← Back</Link>

            <h1 className="text-3xl font-bold mt-2">{movie.title || "Untitled"}</h1>

            {/* Poster */}
            {movie.poster_path ? (
                <img
                    src={`${posterBaseUrl}${movie.poster_path}`}
                    alt={movie.title}
                    style={{ width: "100%", borderRadius: "10px", marginTop: "1rem" }}
                />
            ) : (
                <p>[No poster available]</p>
            )}

            {/* Basic Info */}
            <p>Release Date: {movie.release_date || "Unknown"}</p>
            <p>Runtime: {movie.runtime ? movie.runtime + " min" : "Unknown"}</p>
            <p>Average Rating: {movie.vote_average || avgRating}</p>
            <p>Overview: {movie.overview || "No description available."}</p>

            {/* Genres */}
            {movie.genres?.length > 0 && (
                <p>
                    <strong>Genres:</strong> {movie.genres.map(g => g.name).join(", ")}
                </p>
            )}

            {/* Cast & Crew */}
            {movie.people?.length > 0 && (
                <section className="mt-4 text-left">
                    <h2 className="text-xl font-semibold mb-2">Cast & Crew</h2>
                    <ul>
                        {movie.people.map(person => (
                            <li key={person.id}>
                                {person.name} - {person.pivot.character || person.pivot.job || person.pivot.department}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Videos */}
            {movie.videos?.length > 0 && (
                <section className="mt-4 text-left">
                    <h2 className="text-xl font-semibold mb-2">Videos</h2>
                    <div className="space-y-2">
                        {movie.videos.map(video => (
                            <div key={video.id}>
                                <p>{video.name}</p>
                                {video.site === "YouTube" && (
                                    <iframe
                                        width="100%"
                                        height="315"
                                        src={`https://www.youtube.com/embed/${video.key}`}
                                        title={video.name}
                                        frameBorder="0"
                                        allowFullScreen
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Reviews */}
            {movie.reviews?.length > 0 && (
                <section className="mt-6 text-left">
                    <h2 className="text-xl font-semibold mb-2">Reviews ({movie.reviews.length})</h2>
                    <div className="space-y-4">
                        {movie.reviews.map(review => (
                            <div
                                key={review.id}
                                className="border rounded p-3 bg-gray-50 dark:bg-gray-800"
                            >
                                <p className="font-semibold">{review.user?.name || "Anonymous"}</p>
                                <p>Rating: {review.rating} / 5</p>
                                <p>{review.content || "[No review text]"}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default MovieDetails;
