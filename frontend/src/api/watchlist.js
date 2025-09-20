import api from './api';
import { getToken } from '../utils/auth';

export const addToWatchlist = async (filmId) => {
    if (!filmId) {
        console.error('addToWatchlist called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.post(`/films/${filmId}/watchlist`);
        return response.data;
    } catch (error) {
        console.error('addToWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

export const removeFromWatchlist = async (filmId) => {
    if (!filmId) {
        console.error('removeFromWatchlist called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.delete(`/films/${filmId}/watchlist`);
        return response.data;
    } catch (error) {
        console.error('removeFromWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

/**
 * Fetch the watchlist for a user
 * @param {number|string} userId - optional, user ID of the profile being visited
 */
export const getWatchlist = async (userId) => {
    try {
        const url = userId ? `/users/${userId}/profile` : '/users/profile';
        const response = await api.get(url);
        return Array.isArray(response.data.watchlist) ? response.data.watchlist : [];
    } catch (error) {
        console.error('getWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

export const markAsWatched = async (filmId) => {
    if (!filmId) {
        console.error('markAsWatched called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.post(`/films/${filmId}/watched`);
        return response.data;
    } catch (error) {
        console.error('markAsWatched error:', error);
        throw error.response?.data || error.message;
    }
};

export const markAsUnwatched = async (filmId) => {
    if (!filmId) {
        console.error('markAsUnwatched called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.delete(`/films/${filmId}/watched`);
        return response.data;
    } catch (error) {
        console.error('markAsUnwatched error:', error);
        throw error.response?.data || error.message;
    }
};


/**
 * Fetch the watched movies for a user
 * @param {number|string} userId - optional, user ID of the profile being visited
 */
export const getWatched = async (userId) => {
    try {
        const url = userId ? `/users/${userId}/profile` : '/users/profile';
        const response = await api.get(url);
        return Array.isArray(response.data.watched) ? response.data.watched : [];
    } catch (error) {
        console.error('getWatched error:', error);
        throw error.response?.data || error.message;
    }
};