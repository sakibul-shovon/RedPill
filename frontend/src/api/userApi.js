import axios from 'axios';
import { getAuthHeader } from '../utils/auth';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const getUserProfile = async () => {
    try {
        const response = await axios.get(`${API_URL}/profile`, {
            headers: {
                ...getAuthHeader(),
                'Accept': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};