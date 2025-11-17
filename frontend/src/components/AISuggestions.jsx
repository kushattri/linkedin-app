import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function AISuggestions({ onSelectSuggestion }) {
  const [topic, setTopic] = useState('technology');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const topics = ['technology', 'career', 'business', 'learning'];

  const handleGetSuggestions = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login first');
        return;
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      };

      const response = await axios.post(
        `${API_URL}/ai/suggest-post`, 
        { topic }, 
        config
      );
      setSuggestions(response.data.suggestions);
    } catch (error) {
      console.error('Error getting suggestions:', error.response?.status, error.response?.data);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-suggestions-container">
      <div className="ai-suggestions-header">
        <h3>✨ AI Post Suggestions</h3>
        <p>Get inspired with AI-generated post ideas</p>
      </div>

      <div className="ai-topic-selector">
        {topics.map(t => (
          <button
            key={t}
            className={`topic-btn ${topic === t ? 'active' : ''}`}
            onClick={() => setTopic(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <button
        className="get-suggestions-btn"
        onClick={handleGetSuggestions}
        disabled={loading}
      >
        {loading ? '⏳ Generating...' : '🔮 Get Suggestions'}
      </button>

      <div className="suggestions-list">
        {suggestions.map((suggestion, idx) => (
          <div key={idx} className="suggestion-card">
            <p className="suggestion-text">{suggestion}</p>
            <button
              className="use-suggestion-btn"
              onClick={() => onSelectSuggestion(suggestion)}
            >
              Use This 👆
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
