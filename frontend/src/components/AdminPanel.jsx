import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function AdminPanel() {
  // State management
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'stats'

  // Get token from localStorage
  const token = localStorage.getItem('token');

  // ========================================
  // FETCH ALL USERS
  // ========================================

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(response.data.users);
      setSuccessMessage(`✅ Loaded ${response.data.count} users`);

    } catch (err) {
      setError(err.response?.data?.message || '❌ Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // FETCH STATS
  // ========================================

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStats(response.data.stats);

    } catch (err) {
      setError(err.response?.data?.message || '❌ Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // DELETE USER
  // ========================================

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}? This cannot be undone!`)) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      await axios.delete(`${API_URL}/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Remove user from list
      setUsers(users.filter(u => u.id !== userId));
      setSuccessMessage(`✅ User deleted: ${userName}`);

    } catch (err) {
      setError(err.response?.data?.message || '❌ Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // SUSPEND USER
  // ========================================

  const handleSuspendUser = async (userId, userName) => {
    try {
      setLoading(true);
      setError('');

      await axios.put(`${API_URL}/admin/users/${userId}/suspend`, 
        { reason: 'Suspended by admin' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMessage(`✅ User suspended: ${userName}`);
      fetchUsers(); // Refresh list

    } catch (err) {
      setError(err.response?.data?.message || '❌ Failed to suspend user');
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // UNSUSPEND USER
  // ========================================

  const handleUnsuspendUser = async (userId, userName) => {
    try {
      setLoading(true);
      setError('');

      await axios.put(`${API_URL}/admin/users/${userId}/unsuspend`, 
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMessage(`✅ User unsuspended: ${userName}`);
      fetchUsers(); // Refresh list

    } catch (err) {
      setError(err.response?.data?.message || '❌ Failed to unsuspend user');
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchStats();
    }
  }, [activeTab]);

  // Filter users by email search
  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
    user.firstName.toLowerCase().includes(searchEmail.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchEmail.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>👨‍💼 Admin Panel</h1>
        <button onClick={() => {
          localStorage.clear();
          window.location.href = '/';
        }} className="admin-logout-btn">
          Logout
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          📊 Statistics
        </button>
      </div>

      {/* Messages */}
      {error && <div className="admin-error">{error}</div>}
      {successMessage && <div className="admin-success">{successMessage}</div>}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="admin-users">
          <h2>Users Management</h2>

          {/* Search */}
          <div className="admin-search">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="admin-search-input"
            />
            <button onClick={fetchUsers} className="admin-refresh-btn">
              🔄 Refresh
            </button>
          </div>

          {/* Users Table */}
          {loading ? (
            <div className="admin-loading">⏳ Loading users...</div>
          ) : filteredUsers.length > 0 ? (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Verified</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td><strong>{user.firstName} {user.lastName}</strong></td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`admin-status ${user.isSuspended ? 'suspended' : 'active'}`}>
                          {user.isSuspended ? '🔒 Suspended' : '✅ Active'}
                        </span>
                      </td>
                      <td>
                        {user.isVerified ? '✅ Yes' : '❌ No'}
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="admin-actions">
                        {user.isSuspended ? (
                          <button 
                            className="admin-action-btn unsuspend"
                            onClick={() => handleUnsuspendUser(user.id, user.firstName)}
                            disabled={loading}
                          >
                            🔓 Unsuspend
                          </button>
                        ) : (
                          <button 
                            className="admin-action-btn suspend"
                            onClick={() => handleSuspendUser(user.id, user.firstName)}
                            disabled={loading}
                          >
                            🔒 Suspend
                          </button>
                        )}
                        <button 
                          className="admin-action-btn delete"
                          onClick={() => handleDeleteUser(user.id, user.firstName)}
                          disabled={loading}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-no-users">No users found</div>
          )}
        </div>
      )}

      {/* STATS TAB */}
      {activeTab === 'stats' && (
        <div className="admin-stats">
          <h2>Platform Statistics</h2>

          {loading ? (
            <div className="admin-loading">⏳ Loading stats...</div>
          ) : stats ? (
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <div className="stat-label">Total Users</div>
                  <div className="stat-value">{stats.totalUsers}</div>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <div className="stat-label">Verified Users</div>
                  <div className="stat-value">{stats.verifiedUsers}</div>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <div className="stat-label">Unverified Users</div>
                  <div className="stat-value">{stats.unverifiedUsers}</div>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon">🔒</div>
                <div className="stat-content">
                  <div className="stat-label">Suspended Users</div>
                  <div className="stat-value">{stats.suspendedUsers}</div>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-content">
                  <div className="stat-label">Total Posts</div>
                  <div className="stat-value">{stats.totalPosts}</div>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon">🚀</div>
                <div className="stat-content">
                  <div className="stat-label">Active Users</div>
                  <div className="stat-value">{stats.activeUsers}</div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
