import axios from "axios";
import { getAuthHeader } from "../utils/auth";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const usersApi = {
  /**
   * Get current logged-in user profile
   * Returns user data like id, name, username, email, role, etc.
   */
  getProfile: async () => {
    try {
      const response = await axios.get(`${API_URL}/users/profile`, {
        headers: {
          ...getAuthHeader(),
          'Accept': 'application/json',
        },
      });
      return response.data; // adjust according to your backend structure
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Search users by query string
   */
  searchUsers: async (query) => {
    try {
      const response = await axios.get(`${API_URL}/users/search`, {
        headers: getAuthHeader(),
        params: { query },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};
