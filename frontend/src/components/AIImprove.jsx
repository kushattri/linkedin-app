import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function AIImprove({ content, onImprove }) {
  const [improvement, setImprovement] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImprovePost = async () => {
    if (!content.trim()) return;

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
        `${API_URL}/ai/improve-post`, 
        { content }, 
        config
      );
      setImprovement(response.data.improvedContent);
    } catch (error) {
      console.error('Error improving post:', error.response?.status, error.response?.data);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!improvement) {
    return (
      <button onClick={handleImprovePost} disabled={loading || !content.trim()} className="ai-improve-btn">
        {loading ? '⏳ Analyzing...' : '✨ Improve with AI'}
      </button>
    );
  }

  return (
    <div className="ai-improve-feedback">
      <h4>📝 AI Improvement Suggestions</h4>
      <div className="suggestions-box">
        {improvement.suggestions.map((suggestion, idx) => (
          <p key={idx}>💡 {suggestion}</p>
        ))}
      </div>
      <div className="tips-box">
        <h5>✅ Tips for better engagement:</h5>
        {improvement.tips.map((tip, idx) => (
          <p key={idx}>{tip}</p>
        ))}
      </div>
      <button onClick={() => setImprovement(null)} className="close-btn">Close</button>
    </div>
  );
}
