import React, { useState, useEffect } from 'react';
import { getUserProfile } from '../api/userApi';
import { FaFilm, FaStar, FaComment, FaThumbsUp, FaUserCircle } from 'react-icons/fa';

export default function UserProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        console.log('UserProfile component mounted');
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        console.log('Fetching profile...');
        try {
            const response = await getUserProfile();
            console.log('Profile response:', response);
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
            <div className="min-h-screen bg-gray-900 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex justify-center items-center">
                <div className="text-red-500 text-xl">{error}</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-gray-900 flex justify-center items-center">
                <div className="text-white text-xl">No profile data available</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 pt-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Profile Header */}
                <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
                    <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                        <div className="w-32 h-32 bg-gray-700 rounded-full flex items-center justify-center">
                            <FaUserCircle className="w-24 h-24 text-gray-400" />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-3xl font-bold text-white mb-2">{profile.name}</h1>
                            <p className="text-red-500 text-lg mb-1">@{profile.username}</p>
                            <p className="text-gray-400">{profile.email}</p>
                            <p className="text-sm text-gray-500 mt-2">
                                Member since {new Date(profile.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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

                {/* Role Badge */}
                <div className="bg-gray-800 rounded-lg shadow-xl p-6">
                    <h2 className="text-xl font-semibold text-white mb-4">Account Status</h2>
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
        <div className="bg-gray-800 rounded-lg shadow-xl p-6">
            <div className="flex items-center justify-between">
                <div className="text-red-500">
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-white">{value}</p>
                    <p className="text-sm text-gray-400">{title}</p>
                </div>
            </div>
        </div>
    );
}