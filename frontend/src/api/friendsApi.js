import axios from "axios";
import { getAuthHeader } from "../utils/auth";

const API_URL = `${import.meta.env.VITE_API_URL}/api/friends`;

export const friendsApi = {
  getFriends: async () => {
    const response = await axios.get(`${API_URL}`, { headers: getAuthHeader() });
    return response.data;
  },

  getPendingRequests: async () => {
    const response = await axios.get(`${API_URL}/pending`, { headers: getAuthHeader() });
    return response.data;
  },

  getOutgoingRequests: async () => {
    const response = await axios.get(`${API_URL}/outgoing`, { headers: getAuthHeader() });
    return response.data;
  },

  acceptRequest: async (id) => {
    return axios.post(`${API_URL}/${id}/accept`, {}, { headers: getAuthHeader() });
  },

  declineRequest: async (id) => {
    return axios.post(`${API_URL}/${id}/decline`, {}, { headers: getAuthHeader() });
  },

  removeFriend: async (id) => {
    return axios.delete(`${API_URL}/${id}`, { headers: getAuthHeader() });
  },

  sendRequest: async (receiverId) => {
    try {
      const response = await axios.post(`${API_URL}/${receiverId}/request`, null, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (err) {
      throw err.response?.data || err.message;
    }
  },
};
