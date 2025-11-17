import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function AIChat() {
  const [messages, setMessages] = useState([
    { type: 'ai', text: '👋 Hi! I\'m your AI Assistant. Ask me about careers, networking, productivity, coding, or any professional topic!' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = { type: 'user', text: inputMessage };
    const messageToSend = inputMessage;
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');

    try {
      setLoading(true);
      
      // Get fresh token from localStorage
      const token = localStorage.getItem('token');
      console.log('Token from localStorage:', token ? '✅ Found' : '❌ Not found');
      
      if (!token) {
        throw new Error('No authentication token. Please login again.');
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      };

      console.log('Sending request with headers:', {
        'Authorization': `Bearer ${token.substring(0, 20)}...`,
        'Content-Type': 'application/json'
      });
      
      const response = await axios.post(
        `${API_URL}/ai/chat`, 
        { message: messageToSend }, 
        config
      );
      
      console.log('✅ Response received:', response.data);
      
      const aiMsg = { type: 'ai', text: response.data.response };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('❌ Full error:', error);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);
      
      let errorMessage = '❌ Error: ';
      
      if (error.response?.status === 401) {
        errorMessage += 'Authentication failed. Please login again.';
        // Clear invalid token
        localStorage.removeItem('token');
      } else if (error.response?.status === 500) {
        errorMessage += 'Server error. Check backend console.';
      } else if (error.message === 'No authentication token. Please login again.') {
        errorMessage = error.message;
      } else if (error.request) {
        errorMessage += 'No response from server. Is backend running?';
      } else {
        errorMessage += error.message;
      }
      
      const errorMsg = { type: 'ai', text: errorMessage };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat-container">
      <div className="ai-chat-header">
        <h3>🤖 AI Assistant</h3>
        <p>Your career & professional growth companion</p>
      </div>

      <div className="ai-chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.type}`}>
            <div className="message-avatar">
              {msg.type === 'user' ? '👤' : '🤖'}
            </div>
            <div className="message-content">
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message ai">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <p>⏳ Thinking...</p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="ai-chat-form">
        <input
          type="text"
          placeholder="Ask me anything..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !inputMessage.trim()}>
          Send 📤
        </button>
      </form>
    </div>
  );
}
