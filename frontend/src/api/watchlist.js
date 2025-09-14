import api from './api';

export const addToWatchlist = async (filmId) => {
    try {
        const response = await api.post(`/films/${filmId}/watchlist`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const removeFromWatchlist = async (filmId) => {
    try {
        const response = await api.delete(`/films/${filmId}/watchlist`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getWatchlist = async () => {
    try {
        const response = await api.get('/watchlist');
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};