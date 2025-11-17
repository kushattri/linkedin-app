import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
};

export const aiService = {
  // Get post suggestions
  getSuggestions: async (topic) => {
    try {
      const response = await axios.post(`${API_URL}/ai/suggest-post`, { topic }, { headers });
      return response.data;
    } catch (error) {
      console.error('Error getting suggestions:', error);
      throw error;
    }
  },

  // Chat with AI
  chat: async (message) => {
    try {
      const response = await axios.post(`${API_URL}/ai/chat`, { message }, { headers });
      return response.data;
    } catch (error) {
      console.error('Error chatting:', error);
      throw error;
    }
  },

  // Improve post content
  improvePost: async (content) => {
    try {
      const response = await axios.post(`${API_URL}/ai/improve-post`, { content }, { headers });
      return response.data;
    } catch (error) {
      console.error('Error improving post:', error);
      throw error;
    }
  },
};

export default aiService;
