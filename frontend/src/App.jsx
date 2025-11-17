import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import AdminPanel from './components/AdminPanel';
import Profile from './components/Profile';
import AIChat from './components/AIChat';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home'); // ✅ NEW: Track current page

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const userData = localStorage.getItem('userData');
    
    if (token && userId) {
      setIsLoggedIn(true);
      if (userData) {
        setUser(JSON.parse(userData));
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    setCurrentPage('home'); // ✅ NEW: Go to home after login
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    setCurrentPage('home'); // ✅ NEW: Go to home after register
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userData');
    setIsLoggedIn(false);
    setUser(null);
    setShowRegister(false);
    setCurrentPage('home'); // ✅ NEW: Reset page
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-container">
          <div className="loading-logo">🤝</div>
          <div className="loading-text">Paartnership</div>
          
          <div className="loading-spinner">
            <span></span>
            <span></span>
            <span></span>
          </div>
          
          <div className="loading-line"></div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="app">
        <div className="auth-page">
          <div className="auth-left">
            <div className="auth-header">
              <h1>🤝 Paartnership</h1>
            </div>

            <div className="auth-content">
              <h2>Build your professional brand & network to get ahead in your career</h2>

              {showRegister ? (
                <>
                  <Register onRegisterSuccess={handleRegisterSuccess} />
                  <p className="switch-auth">
                    Already have an account? 
                    <button onClick={() => setShowRegister(false)}>Sign in</button>
                  </p>
                </>
              ) : (
                <>
                  <Login onLoginSuccess={handleLoginSuccess} />
                  <p className="switch-auth">
                    New to Paartnership? 
                    <button onClick={() => setShowRegister(true)}>Join now</button>
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="auth-right">
            <div className="hero-image">
              <div className="hero-overlay">
                <div className="hero-text">find your 🤝</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ NEW: RENDER PROFILE PAGE
  if (currentPage === 'profile') {
    return (
      <div className="app">
        <nav className="navbar">
          <div className="nav-left">
            <h1 onClick={() => setCurrentPage('home')} style={{cursor: 'pointer'}}>
              🤝 Paartnership
            </h1>
          </div>
          <div className="nav-info">
            <button className="nav-btn" onClick={() => setCurrentPage('home')}>
              🏠 Home
            </button> 
            <button className="branding-navbar-btn" onClick={() => alert('🎨 Branding features - coming soon!')}>
              🎨 Brand Page
            </button>
            <span>Welcome, <strong>{user?.firstName}</strong></span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </nav>
        <main>
          <Profile user={user} onLogout={handleLogout} />
        </main>
      </div>
    );
  }

  // ✅ NEW: RENDER AI CHAT PAGE
  if (currentPage === 'ai-chat') {
    return (
      <div className="app">
        <nav className="navbar">
          <div className="nav-left">
            <h1 onClick={() => setCurrentPage('home')} style={{cursor: 'pointer'}}>
              🤝 Paartnership
            </h1>
          </div>
          <div className="nav-info">
            <button className="nav-btn" onClick={() => setCurrentPage('home')}>
              🏠 Home
            </button>
            <button className="nav-btn" onClick={() => setCurrentPage('profile')}>
              👤 Profile
            </button>
            <button className="branding-navbar-btn" onClick={() => alert('🎨 Branding features - coming soon!')}>
              🎨 Brand Page
            </button>
            <span>Welcome, <strong>{user?.firstName}</strong></span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </nav>
        <main>
          <AIChat user={user} onLogout={handleLogout} />
        </main>
      </div>
    );
  }

  // ✅ DEFAULT: RENDER HOME PAGE
  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-left">
          <h1>🤝 Paartnership</h1>
        </div>
        <div className="nav-info">
          <button className="nav-btn" onClick={() => setCurrentPage('profile')}>
            👤 Profile
          </button> 
          <button className="branding-navbar-btn" onClick={() => alert('🎨 Branding features - coming soon!')}>
            🎨 Brand Page
          </button>
          <span>Welcome, <strong>{user?.firstName}</strong></span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
      <main>
        <Home 
  userId={user?.id} 
  userName={`${user?.firstName} ${user?.lastName}`}
  onNavigateTo={setCurrentPage}
/>      </main>
    </div>
  );
}

export default App;
