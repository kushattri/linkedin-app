import { useState, useEffect } from 'react';
import axios from 'axios';
import AIChat from './AIChat';
import AISuggestions from './AISuggestions';
import AIImprove from './AIImprove';
import './Home.css';

const API_URL = 'http://localhost:5000/api';

export default function Home({ userId, userName, onNavigateTo }) {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(false);
  const [postLoading, setPostLoading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(localStorage.getItem('profilePhoto') || '');
  const [coverPhoto, setCoverPhoto] = useState(localStorage.getItem('coverPhoto') || '');
  const [brandingModal, setBrandingModal] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(localStorage.getItem('brandTheme') || 'professional');

  const token = localStorage.getItem('token');

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/posts`, { headers });
      setPosts(response.data);
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result;
        setProfilePhoto(base64);
        localStorage.setItem('profilePhoto', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result;
        setCoverPhoto(base64);
        localStorage.setItem('coverPhoto', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const brandThemes = {
    professional: {
      primary: '#0066cc',
      secondary: '#0a4fa0',
      accent: '#667eea',
      name: '💼 Professional Blue'
    },
    vibrant: {
      primary: '#e74c3c',
      secondary: '#c0392b',
      accent: '#e67e22',
      name: '🎨 Vibrant Red'
    },
    nature: {
      primary: '#27ae60',
      secondary: '#229954',
      accent: '#1abc9c',
      name: '🌿 Nature Green'
    },
    elegant: {
      primary: '#8e44ad',
      secondary: '#6c3483',
      accent: '#af7ac5',
      name: '✨ Elegant Purple'
    },
    modern: {
      primary: '#2c3e50',
      secondary: '#34495e',
      accent: '#3498db',
      name: '🚀 Modern Dark'
    },
  };

  const currentTheme = brandThemes[selectedBrand];

  const handleBrandingSelect = (brand) => {
    setSelectedBrand(brand);
    localStorage.setItem('brandTheme', brand);
    setBrandingModal(false);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    try {
      setPostLoading(true);
      await axios.post(`${API_URL}/posts`, { content: newPost }, { headers });
      setNewPost('');
      fetchPosts();
    } catch (err) {
      console.error('Error creating post:', err);
    } finally {
      setPostLoading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await axios.post(`${API_URL}/posts/${postId}/like`, {}, { headers });
      setPosts(posts.map(post => post._id === postId ? response.data : post));
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleComment = async (postId) => {
    const commentText = prompt('Write your comment:');
    if (!commentText) return;

    try {
      const response = await axios.post(
        `${API_URL}/posts/${postId}/comment`,
        { text: commentText },
        { headers }
      );
      setPosts(posts.map(post => post._id === postId ? response.data : post));
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  return (
    <div className="home-layout">
      {/* LEFT SIDEBAR */}
      <div className="left-sidebar">
        <div className="profile-card">
          {/* COVER PHOTO */}
          <div 
            className="profile-header"
            style={coverPhoto ? { backgroundImage: `url(${coverPhoto})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
          >
            <label className="cover-photo-upload">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleCoverPhotoUpload}
                style={{ display: 'none' }}
              />
              <div className="cover-upload-overlay">
                <span>📷 Upload Cover Photo</span>
              </div>
            </label>
          </div>

          {/* PROFILE PHOTO */}
          <label className="profile-avatar-upload">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleProfilePhotoUpload}
              style={{ display: 'none' }}
            />
            <div className="profile-avatar">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="profile-photo-img" />
              ) : (
                <span>{userName?.charAt(0).toUpperCase()}</span>
              )}
              <div className="avatar-upload-overlay">
                <span>📷</span>
              </div>
            </div>
          </label>

          <div className="profile-info">
            <h3>{userName}</h3>
            <p>Professional</p>
          </div>
          <div className="profile-divider"></div>
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-label">Profile viewers</span>
              <span className="stat-value">25</span>
            </div>
            <div className="stat">
              <span className="stat-label">Post impressions</span>
              <span className="stat-value">150</span>
            </div>
          </div>
        </div>

        {/* PREMIUM SECTION */}
        <div className="sidebar-section">
          <p className="section-title">💰 Network smarter with Premium</p>
          <p className="section-desc">Get access to advanced search, messaging, and more.</p>
          <button className="premium-btn">Try Premium for ₹0</button>
        </div>
      </div>

      {/* CENTER FEED */}
      <div className="center-feed">
        {/* Create Post Card */}
        <div className="create-post-card">
          <div className="post-input-wrapper">
            <div className="user-avatar-small">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="small-profile-photo" />
              ) : (
                <span>{userName?.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <input
              type="text"
              placeholder="Start a post"
              className="post-input"
              onClick={() => document.querySelector('.post-textarea')?.focus()}
            />
          </div>

          <div className="post-actions-bar">
            <button className="action-item">
              <span>🎥</span> Video
            </button>
            <button className="action-item">
              <span>📸</span> Photo
            </button>
            <button className="action-item">
              <span>📝</span> Article
            </button>
          </div>

          <form onSubmit={handleCreatePost} className="hidden-form">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share your thoughts..."
              className="post-textarea"
            />
            <div className="form-actions">
              <AIImprove content={newPost} onImprove={(improved) => setNewPost(improved)} />
              <button type="submit" disabled={!newPost.trim() || postLoading} className="submit-post-btn">
                {postLoading ? '⏳ Posting...' : '✍️ Post'}
              </button>
            </div>
          </form>
        </div>

        {/* Sort Posts */}
        <div className="posts-header">
          <span>Sort by: Top</span>
        </div>

        {/* Posts List */}
        <div className="posts-section">
          {loading ? (
            <p className="loading-text">⏳ Loading posts...</p>
          ) : posts.length === 0 ? (
            <p className="no-posts">📭 No posts yet. Be the first to share!</p>
          ) : (
            <div className="posts-list">
              {posts.map(post => (
                <div key={post._id} className="post-card">
                  <div className="post-header">
                    <div className="post-author">
                      <div className="author-avatar-large">
                        <span>{post.author?.firstName?.charAt(0)}</span>
                      </div>
                      <div className="author-details">
                        <h4>{post.author?.firstName} {post.author?.lastName}</h4>
                        <p className="author-title">Professional</p>
                        <small>{new Date(post.createdAt).toLocaleDateString()}</small>
                      </div>
                    </div>
                    <button className="more-btn">⋯</button>
                  </div>

                  <div className="post-content">
                    <p>{post.content}</p>
                  </div>

                  <div className="post-stats">
                    <span>👍 {post.likes?.length || 0} reactions</span>
                    <span>💬 {post.comments?.length || 0} comments</span>
                    <span>📤 Shares</span>
                  </div>

                  <div className="post-footer">
                    <button className="action-btn" onClick={() => handleLike(post._id)}>
                      👍 Like
                    </button>
                    <button className="action-btn" onClick={() => handleComment(post._id)}>
                      💬 Comment
                    </button>
                    <button className="action-btn">
                      📤 Share
                    </button>
                  </div>

                  {post.comments && post.comments.length > 0 && (
                    <div className="comments-section">
                      {post.comments.map((comment, idx) => (
                        <div key={idx} className="comment">
                          <div className="comment-avatar">
                            <span>{comment.user?.firstName?.charAt(0)}</span>
                          </div>
                          <div className="comment-content">
                            <strong>{comment.user?.firstName}</strong>
                            <p>{comment.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="right-sidebar">
        <AIChat />
        <AISuggestions onSelectSuggestion={(suggestion) => setNewPost(suggestion)} />
        <div className="news-card">
          <div className="news-header">
            <h3>🔔 Paartnership News</h3>
            <button className="info-btn">ℹ️</button>
          </div>
          <div className="news-content">
            <div className="news-item">
              <p className="news-title">Top stories</p>
              <small>1h ago • 2,632 readers</small>
            </div>
            <div className="news-item">
              <p className="news-title">Technology innovation</p>
              <small>1h ago • 2,286 readers</small>
            </div>
            <div className="news-item">
              <p className="news-title">Career growth tips</p>
              <small>1h ago • 1,500 readers</small>
            </div>
            <button className="show-more-btn">Show more</button>
          </div>
        </div>
      </div>

      {/* BRANDING MODAL */}
      {brandingModal && (
        <div className="modal-overlay" onClick={() => setBrandingModal(false)}>
          <div className="branding-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🎨 Choose Your Brand Theme</h2>
              <button className="modal-close" onClick={() => setBrandingModal(false)}>✕</button>
            </div>

            <div className="brand-themes-grid">
              {Object.entries(brandThemes).map(([key, theme]) => (
                <div 
                  key={key}
                  className={`brand-card ${selectedBrand === key ? 'selected' : ''}`}
                  onClick={() => handleBrandingSelect(key)}
                  style={{ borderColor: theme.primary }}
                >
                  <div className="brand-preview" style={{ background: theme.primary }}>
                    <div className="brand-color-sample" style={{ background: theme.secondary }}></div>
                    <div className="brand-color-sample" style={{ background: theme.accent }}></div>
                  </div>
                  <p className="brand-name">{theme.name}</p>
                  {selectedBrand === key && <div className="checkmark">✓</div>}
                </div>
              ))}
            </div>

            <div className="brand-preview-section">
              <h3>Preview</h3>
              <button 
                className="preview-button"
                style={{ background: currentTheme.primary }}
              >
                Sample Button
              </button>
              <p style={{ color: currentTheme.secondary }}>Secondary Color Text</p>
              <div style={{ background: currentTheme.accent + '20', padding: '1rem', borderRadius: '8px', marginTop: '1rem' }}>
                Accent Color Background
              </div>
            </div>

            <div className="modal-actions">
              <button 
                className="btn-primary"
                onClick={() => setBrandingModal(false)}
                style={{ background: currentTheme.primary }}
              >
                Apply Theme
              </button>
              <button className="btn-secondary" onClick={() => setBrandingModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
