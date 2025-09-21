import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersApi } from '../api/usersApi';
import { getWatchlist, getWatched } from '../api/watchlist';
import { FaFilm, FaStar, FaComment, FaThumbsUp, FaBookmark, FaBrain } from 'react-icons/fa';
import UserReviewsSection from './UserReviewsSection';
import UserForumPostsSection from './UserForumPostsSection';
import UserProfileAnalysis from '../components/UserProfileAnalysis';
import { analyzeUserProfile } from '../services/profileAnalysis';
import { useUser } from '../context/UserContext';

export default function UserProfile() {
    const { id } = useParams(); // if visiting /profile/:id
    const { user: currentUser } = useUser(); // Get current logged in user
    const [profile, setProfile] = useState(null);
    const [watchlist, setWatchlist] = useState([]);
    const [watched, setWatched] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [forumPosts, setForumPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Analysis states
    const [analysis, setAnalysis] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [showAnalysis, setShowAnalysis] = useState(false);

    // Check if this is the current user's own profile
    const isOwnProfile = !id || (currentUser && profile && currentUser.id === profile.id);

    useEffect(() => {
        fetchProfileData();
    }, [id]);

    const fetchProfileData = async () => {
        setLoading(true);
        try {
            let profileRes;

            if (id) {
                profileRes = await usersApi.visitProfile(id); // returns { user: {...}, watchlist: [...], watched: [...] }
            } else {
                profileRes = await usersApi.getProfile(); // returns { user: {...}, watchlist: [...], watched: [...] }
            }

            const user = profileRes.data?.user || profileRes.user || profileRes;
            setProfile(user);

            // Extract watchlist & watched safely
            const watchlistData =
                profileRes.data?.watchlist ||
                profileRes.watchlist ||
                profileRes.data?.user?.watchlist ||
                [];
            const watchedData =
                profileRes.data?.watched ||
                profileRes.watched ||
                profileRes.data?.user?.watched ||
                [];

            setWatchlist(Array.isArray(watchlistData) ? watchlistData : []);
            setWatched(Array.isArray(watchedData) ? watchedData : []);

            // Reviews & forum posts
            setReviews(user.reviews || []);
            setForumPosts(user.forum_posts || []);

            setLoading(false);
        } catch (err) {
            console.error('Profile fetch error:', err);
            setError(err.message || 'Failed to load profile');
            setLoading(false);
        }
    };

    const handleAnalyzeProfile = async () => {
        if (!profile || isOwnProfile || analysisLoading) return;
        
        setAnalysisLoading(true);
        try {
            const userData = {
                ...profile,
                watchlist: watchlist,
                watchedMovies: watched,
                reviews: reviews
            };
            
            const result = await analyzeUserProfile(userData);
            setAnalysis(result);
            setShowAnalysis(true);
        } catch (error) {
            console.error('Analysis failed:', error);
            // Could show a toast error here
        } finally {
            setAnalysisLoading(false);
        }
    };

    const handleCloseAnalysis = () => {
        setShowAnalysis(false);
    };



    if (loading) return <LoadingScreen />;
    if (error) return <ErrorScreen message={error} />;
    if (!profile) return <ErrorScreen message="No profile data available" />;

    return (
        <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-20 px-2 xs:px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <ProfileHeader profile={profile} />
                <StatsGrid
                    profile={profile}
                    watchedCount={watched.length} // array exists, keep as is
                    reviewsCount={profile.reviews_count || 0}
                    forumPostsCount={profile.forum_posts_count || 0}
                />
                
                {/* AI Analysis Button - Only show for other users */}
                {!isOwnProfile && (
                    <div className="mb-8">
                        {!showAnalysis ? (
                            <div className="text-center">
                                <button
                                    onClick={handleAnalyzeProfile}
                                    disabled={analysisLoading}
                                    className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
                                >
                                    {analysisLoading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Analyzing Movie Personality...
                                        </>
                                    ) : (
                                        <>
                                            <FaBrain className="text-lg" />
                                            Analyze Movie Personality
                                        </>
                                    )}
                                </button>
                                <p className="text-gray-400 text-sm mt-2">
                                    Discover {profile.name}'s movie preferences and compatibility
                                </p>
                            </div>
                        ) : (
                            <UserProfileAnalysis 
                                analysis={analysis}
                                onClose={handleCloseAnalysis}
                            />
                        )}
                    </div>
                )}
                
                <MoviesSection title="Watchlist" movies={watchlist} linkPrefix="/movies" />
                <MoviesSection title="Watched Movies" movies={watched} linkPrefix="/movies" />                
                <UserReviewsSection userId={profile.id} />
                <UserForumPostsSection userId={profile.id} />
                <UserActivity profile={profile} />
            </div>
        </div>
    );
}

// ----------------------
// Sub Components
// ----------------------

function LoadingScreen() {
    return (
        <div className="min-h-screen flex justify-center items-center bg-white dark:bg-black dark:text-gray-200">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
        </div>
    );
}

function ErrorScreen({ message }) {
    return (
        <div className="min-h-screen flex justify-center items-center bg-white dark:bg-black dark:text-gray-200">
            <div className="text-red-500 text-xl">{message}</div>
        </div>
    );
}

function ProfileHeader({ profile }) {
    return (
        <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 mb-6">
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                <div className="w-24 h-24 xs:w-32 xs:h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden">
                    <img
                        src={`https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(profile.username)}`}
                        alt={profile.username}
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h1 className="text-2xl xs:text-3xl font-bold text-gray-900 dark:text-white mb-2">{profile.name}</h1>
                    <p className="text-red-500 text-base xs:text-lg mb-1">@{profile.username}</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm xs:text-base">{profile.email}</p>
                    <p className="text-xs xs:text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Member since {new Date(profile.created_at).toLocaleDateString()}
                    </p>
                </div>
            </div>
        </div>
    );
}

function StatsGrid({ profile, watchedCount, reviewsCount, forumPostsCount }) {
    return (
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={<FaFilm />} title="Films Watched" value={watchedCount || 0} />
            <StatCard icon={<FaStar />} title="Reviews" value={reviewsCount} />
            <StatCard icon={<FaComment />} title="Forum Posts" value={forumPostsCount} />
            <StatCard icon={<FaThumbsUp />} title="Liked Reviews" value={profile.liked_reviews_count || 0} />
        </div>
    );
}

function StatCard({ icon, title, value }) {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-none rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
                <div className="text-red-500">{icon}</div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                </div>
            </div>
        </div>
    );
}

function MoviesSection({ title, movies, linkPrefix }) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    
    // Calculate pagination
    const totalPages = Math.ceil(movies.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentMovies = movies.slice(startIndex, endIndex);
    
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };
    
    return (
        <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <FaBookmark className="text-red-500 w-6 h-6 mr-2" />
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {movies.length} movie{movies.length !== 1 ? 's' : ''}
                </span>
            </div>
            
            {movies.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400">No movies in this list yet.</p>
            ) : (
                <>
                    <div className="space-y-2 mb-4">
                        {currentMovies.map((movie) => (
                            <Link
                                key={movie.id}
                                to={`${linkPrefix}/${movie.id}`}
                                className="flex items-center justify-between p-3 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200"
                            >
                                <div className="flex-1">
                                    <h3 className="text-gray-900 dark:text-white font-medium">{movie.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">{movie.year || movie.release_date?.substring(0, 4)}</p>
                                </div>
                                <FaFilm className="text-red-500 w-4 h-4 ml-2" />
                            </Link>
                        ))}
                    </div>
                    
                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center space-x-2 mt-4">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                            >
                                Previous
                            </button>
                            
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`px-3 py-1 rounded-md transition-colors ${
                                        currentPage === page
                                            ? 'bg-red-500 text-white'
                                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                            
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                    
                    <div className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Showing {startIndex + 1}-{Math.min(endIndex, movies.length)} of {movies.length}
                    </div>
                </>
            )}
        </div>
    );
}

function UserActivity({ profile }) {
    return (
        <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Account Status & Activity</h2>
            <div className="flex flex-col gap-2">
                <div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${profile.role === 1 ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}>
                        {profile.role === 1 ? 'Admin' : 'User'}
                    </span>
                    {profile.is_banned && (
                        <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-600 text-white ml-2">
                            Account Banned
                        </span>
                    )}
                </div>
                <div className="flex gap-4 mt-2">
                    <p className="text-gray-700 dark:text-gray-300">Reviews: {profile.reviews_count || 0}</p>
                    <p className="text-gray-700 dark:text-gray-300">Forum Posts: {profile.forum_posts_count || 0}</p>
                    <p className="text-gray-700 dark:text-gray-300">Films: {profile.films_count || 0}</p>
                </div>
            </div>
        </div>
    );
}
