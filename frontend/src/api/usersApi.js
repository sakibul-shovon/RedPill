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
          Accept: "application/json",
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Visit another user's profile (requires friendship)
   * Returns user's forum posts, watchlist, watched films, and reviews
   */
  visitProfile: async (userId, pageParams = {}) => {
    try {
      const response = await axios.get(`${API_URL}/users/${userId}/profile`, {
        headers: getAuthHeader(),
        params: pageParams, // allows ?page=2 for pagination
      });
      return response.data;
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
