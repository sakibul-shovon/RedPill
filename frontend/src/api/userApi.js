import axios from 'axios';
import { getAuthHeader } from '../utils/auth';

const API_URL = 'http://127.0.0.1:8000/api';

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