import React, { useState, useEffect } from 'react';
import { usersApi } from '../api/usersApi';
import { getWatchlist } from '../api/watchlist';
import { Link } from 'react-router-dom';
import { FaFilm, FaStar, FaComment, FaThumbsUp, FaUserCircle, FaBookmark } from 'react-icons/fa';

export default function UserProfile() {
    const [profile, setProfile] = useState(null);
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // console.log('UserProfile component mounted');
        fetchProfile();
        fetchWatchlist();
    }, []);

    const fetchWatchlist = async () => {
        try {
            const response = await getWatchlist();
            console.log('Profile page watchlist data:', response.data);
            
            // Process the data to match backend structure (response.data.data)
            let processedData = [];
            
            if (response.data?.data && Array.isArray(response.data.data)) {
                processedData = response.data.data;
            } else if (Array.isArray(response.data)) {
                processedData = response.data;
            } else if (response.data?.watchlist) {
                processedData = response.data.watchlist;
            } else if (typeof response.data === 'object') {
                processedData = [response.data];
            }
            
            setWatchlist(processedData);
        } catch (err) {
            console.error('Watchlist error:', err);
        }
    };

    const fetchProfile = async () => {
        // console.log('Fetching profile...');
        try {
            const response = await usersApi.getProfile();
           // console.log('Profile response:', response);
            setProfile(response.data.user);
            setLoading(false);
        } catch (err) {
            console.error('Profile error:', err);
            setError(err.message || 'Failed to load profile');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400 dark:border-yellow-400"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200 flex justify-center items-center">
                <div className="text-red-500 text-xl">{error}</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200 flex justify-center items-center">
                <div className="text-gray-900 dark:text-gray-200 text-xl">No profile data available</div>
            </div>
        );
    }

    return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200 pt-20 px-2 xs:px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Profile Header */}
                <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 mb-6 transition-colors duration-300">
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

                {/* Stats Grid */}
                <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard
                        icon={<FaFilm className="w-6 h-6" />}
                        title="Films Watched"
                        value={profile.films_count}
                    />
                    <StatCard
                        icon={<FaStar className="w-6 h-6" />}
                        title="Reviews"
                        value={profile.reviews_count}
                    />
                    <StatCard
                        icon={<FaComment className="w-6 h-6" />}
                        title="Comments"
                        value={profile.comments_count}
                    />
                    <StatCard
                        icon={<FaThumbsUp className="w-6 h-6" />}
                        title="Liked Reviews"
                        value={profile.liked_reviews_count}
                    />
                </div>

                {/* Watchlist Section */}
                <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 mb-6 transition-colors duration-300">
                    <div className="flex items-center mb-4">
                        <FaBookmark className="text-red-500 w-6 h-6 mr-2" />
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Watchlist</h2>
                    </div>
                    {watchlist.length === 0 ? (
                        <p className="text-gray-600 dark:text-gray-400">No movies in your watchlist yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {watchlist.map((movie) => (
                                <Link 
                                    to={`/movies/${movie.id}`} 
                                    key={movie.id}
                                    className="flex items-center justify-between p-3 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200"
                                >
                                    <div className="flex-1">
                                        <h3 className="text-gray-900 dark:text-white font-medium">{movie.title}</h3>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm">{movie.year}</p>
                                    </div>
                                    <FaFilm className="text-red-500 w-4 h-4 ml-2" />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Role Badge */}
                <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6 transition-colors duration-300">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Account Status</h2>
                    <div className="flex items-center space-x-4">
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold
                            ${profile.role === 1 ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}>
                            {profile.role === 1 ? 'Admin' : 'User'}
                        </span>
                        {profile.is_banned && (
                            <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-600 text-white">
                                Account Banned
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, title, value }) {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-none rounded-lg shadow-md p-6 transition-colors duration-300">
            <div className="flex items-center justify-between">
                <div className="text-red-500">
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                </div>
            </div>
        </div>
    );
}