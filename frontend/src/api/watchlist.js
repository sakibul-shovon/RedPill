import api from './api';
import { getToken } from '../utils/auth';

export const addToWatchlist = async (filmId) => {
    console.log('addToWatchlist called with filmId:', filmId);
    if (!filmId) {
        console.error('addToWatchlist called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.post(`/films/${filmId}/watchlist`);
        console.log('addToWatchlist response:', response);
        return response.data;
    } catch (error) {
        console.error('addToWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

export const removeFromWatchlist = async (filmId) => {
    console.log('removeFromWatchlist called with filmId:', filmId);
    if (!filmId) {
        console.error('removeFromWatchlist called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.delete(`/films/${filmId}/watchlist`);
        console.log('removeFromWatchlist response:', response);
        return response.data;
    } catch (error) {
        console.error('removeFromWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

export const getWatchlist = async () => {
    console.log('getWatchlist called');
    const token = getToken();
    if (!token) {
        console.error('No auth token found. User is not logged in.');
        throw new Error('You must be logged in to view your watchlist.');
    }
    try {
        const response = await api.get('/watchlist');
        console.log('getWatchlist response:', response);
        // Return the complete response to be consistent
        return response;
    } catch (error) {
        console.error('getWatchlist error:', error);
        throw error.response?.data || error.message;
    }
};

export const markAsWatched = async (filmId) => {
    console.log('markAsWatched called with filmId:', filmId);
    if (!filmId) {
        console.error('markAsWatched called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.post(`/films/${filmId}/watched`);
        console.log('markAsWatched response:', response);
        return response.data;
    } catch (error) {
        console.error('markAsWatched error:', error);
        throw error.response?.data || error.message;
    }
};

export const markAsUnwatched = async (filmId) => {
    console.log('markAsUnwatched called with filmId:', filmId);
    if (!filmId) {
        console.error('markAsUnwatched called with invalid filmId:', filmId);
        throw new Error('Invalid film ID');
    }
    
    try {
        const response = await api.delete(`/films/${filmId}/watched`);
        console.log('markAsUnwatched response:', response);
        return response.data;
    } catch (error) {
        console.error('markAsUnwatched error:', error);
        throw error.response?.data || error.message;
    }
};

export const getWatched = async () => {
    console.log('getWatched called');
    const token = getToken();
    if (!token) {
        console.error('No auth token found. User is not logged in.');
        throw new Error('You must be logged in to view your watched movies.');
    }
    try {
        const response = await api.get('/watched');
        console.log('getWatched response:', response);
        return response.data;
    } catch (error) {
        console.error('getWatched error:', error);
        throw error.response?.data || error.message;
    }
};