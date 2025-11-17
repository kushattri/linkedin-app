import { useState, useEffect } from 'react';
import axios from 'axios';
import './Profile.css';

const API_URL = 'http://localhost:5000/api';

export default function Profile({ user, onLogout }) {
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    headline: user?.headline || 'Professional',
    bio: user?.bio || '',
    location: user?.location || '',
    profilePhoto: user?.profilePhoto || null,
    coverPhoto: user?.coverPhoto || null,
    skills: user?.skills || [],
    experience: user?.experience || [],
  });

  const [isEditing, setIsEditing] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newExperience, setNewExperience] = useState({
    title: '',
    company: '',
    startDate: '',
    endDate: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // Handle Profile Photo Upload
  const handlePhotoUpload = (e, photoType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData(prev => ({
          ...prev,
          [photoType]: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Skill
  const addSkill = () => {
    if (newSkill.trim() && !profileData.skills.includes(newSkill)) {
      setProfileData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill],
      }));
      setNewSkill('');
    }
  };

  // Remove Skill
  const removeSkill = (index) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  // Add Experience
  const addExperience = () => {
    if (newExperience.title && newExperience.company) {
      setProfileData(prev => ({
        ...prev,
        experience: [...prev.experience, newExperience],
      }));
      setNewExperience({
        title: '',
        company: '',
        startDate: '',
        endDate: '',
        description: '',
      });
    }
  };

  // Remove Experience
  const removeExperience = (index) => {
    setProfileData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  // Save Profile
  const saveProfile = async () => {
    setLoading(true);
    try {
      await axios.put(
        `${API_URL}/users/profile`,
        profileData,
        { headers }
      );
      setIsEditing(false);
      alert('✅ Profile updated successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('❌ Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  
  return (
    <div className="profile-container">
      {/* HERO SECTION WITH COVER PHOTO */}
      <div className="profile-hero">
        <div className="hero-background" style={
          profileData.coverPhoto 
            ? { backgroundImage: `url(${profileData.coverPhoto})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }
        }>
          <div className="hero-controls">
            {isEditing && (
              <label className="edit-cover-btn">
                📸 Update Cover Photo
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e, 'coverPhoto')}
                />
              </label>
            )}
            <button className="edit-btn" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? '❌ Cancel' : '✏️ Edit Profile'}
            </button>
          </div>
        </div>

        {/* PROFILE CARD */}
        <div className="profile-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {profileData.profilePhoto ? (
                <img src={profileData.profilePhoto} alt="Profile" className="avatar-img" />
              ) : (
                <div className="avatar-placeholder">
                  {profileData.firstName?.charAt(0).toUpperCase()}
                </div>
              )}
              {isEditing && (
                <label className="photo-upload-label">
                  📷
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'profilePhoto')}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="profile-info-section">
            <div className="profile-name-group">
              {isEditing ? (
                <div className="name-inputs">
                  <input
                    type="text"
                    placeholder="First Name"
                    value={profileData.firstName}
                    onChange={(e) =>
                      setProfileData(prev => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    className="edit-input"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={profileData.lastName}
                    onChange={(e) =>
                      setProfileData(prev => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    className="edit-input"
                  />
                </div>
              ) : (
                <h1 className="profile-name">
                  {profileData.firstName} {profileData.lastName}
                </h1>
              )}
            </div>

            {isEditing ? (
              <input
                type="text"
                placeholder="Professional headline (e.g., Senior Developer)"
                value={profileData.headline}
                onChange={(e) =>
                  setProfileData(prev => ({
                    ...prev,
                    headline: e.target.value,
                  }))
                }
                className="edit-input headline-input"
              />
            ) : (
              <p className="profile-headline">{profileData.headline}</p>
            )}

            {isEditing ? (
              <input
                type="text"
                placeholder="Location"
                value={profileData.location}
                onChange={(e) =>
                  setProfileData(prev => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
                className="edit-input"
              />
            ) : (
              <p className="profile-location">📍 {profileData.location || 'Location not added'}</p>
            )}

            {/* PROFILE STATS */}
            <div className="profile-stats-grid">
              <div className="stat-box">
                <span className="stat-number">25</span>
                <span className="stat-label">Profile viewers</span>
              </div>
              <div className="stat-box">
                <span className="stat-number">150</span>
                <span className="stat-label">Post impressions</span>
              </div>
              <div className="stat-box">
                <span className="stat-number">{profileData.skills.length}</span>
                <span className="stat-label">Skills</span>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="profile-actions">
              {isEditing ? (
                <>
                  <button
                    className="btn-primary"
                    onClick={saveProfile}
                    disabled={loading}
                  >
                    {loading ? '💾 Saving...' : '💾 Save Changes'}
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    ❌ Cancel
                  </button>
                </>
              ) : (
                <>
                  <button className="btn-primary" onClick={() => setIsEditing(true)}>
                    ✏️ Edit Profile
                  </button>
                  <button className="btn-logout" onClick={onLogout}>
                    🚪 Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="profile-content">
        {/* ABOUT SECTION */}
        <section className="profile-section">
          <div className="section-header">
            <h2>About</h2>
          </div>
          {isEditing ? (
            <textarea
              placeholder="Write a brief professional bio about yourself..."
              value={profileData.bio}
              onChange={(e) =>
                setProfileData(prev => ({
                  ...prev,
                  bio: e.target.value,
                }))
              }
              className="edit-textarea"
              rows="4"
            />
          ) : (
            <p className="section-content">
              {profileData.bio || 'No bio added yet. Click edit to add your professional summary.'}
            </p>
          )}
        </section>

        {/* SKILLS SECTION */}
        <section className="profile-section">
          <div className="section-header">
            <h2>Skills</h2>
          </div>

          {isEditing && (
            <div className="add-skill-box">
              <input
                type="text"
                placeholder="Add a skill (e.g., React, Python, etc.)"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                className="edit-input"
              />
              <button className="btn-small" onClick={addSkill}>
                ➕ Add
              </button>
            </div>
          )}

          <div className="skills-container">
            {profileData.skills.length === 0 ? (
              <p className="empty-state">No skills added yet</p>
            ) : (
              profileData.skills.map((skill, idx) => (
                <div key={idx} className="skill-tag">
                  {skill}
                  {isEditing && (
                    <button
                      className="remove-btn"
                      onClick={() => removeSkill(idx)}
                      title="Remove skill"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <section className="profile-section">
          <div className="section-header">
            <h2>Experience</h2>
            {isEditing && (
              <span className="experience-count">
                {profileData.experience.length} position{profileData.experience.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {profileData.experience.length === 0 ? (
            <p className="empty-state">No experience added yet</p>
          ) : (
            <div className="experience-list">
              {profileData.experience.map((exp, idx) => (
                <div key={idx} className="experience-card">
                  {isEditing ? (
                    <div className="experience-form">
                      <input
                        type="text"
                        placeholder="Job Title"
                        value={exp.title}
                        onChange={(e) => {
                          const updated = [...profileData.experience];
                          updated[idx].title = e.target.value;
                          setProfileData({ ...profileData, experience: updated });
                        }}
                        className="edit-input"
                      />
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...profileData.experience];
                          updated[idx].company = e.target.value;
                          setProfileData({ ...profileData, experience: updated });
                        }}
                        className="edit-input"
                      />
                      <div className="date-inputs">
                        <input
                          type="text"
                          placeholder="Start Date (e.g., Jan 2020)"
                          value={exp.startDate}
                          onChange={(e) => {
                            const updated = [...profileData.experience];
                            updated[idx].startDate = e.target.value;
                            setProfileData({ ...profileData, experience: updated });
                          }}
                          className="edit-input"
                        />
                        <input
                          type="text"
                          placeholder="End Date (e.g., Present)"
                          value={exp.endDate}
                          onChange={(e) => {
                            const updated = [...profileData.experience];
                            updated[idx].endDate = e.target.value;
                            setProfileData({ ...profileData, experience: updated });
                          }}
                          className="edit-input"
                        />
                      </div>
                      <textarea
                        placeholder="Job description (optional)"
                        value={exp.description}
                        onChange={(e) => {
                          const updated = [...profileData.experience];
                          updated[idx].description = e.target.value;
                          setProfileData({ ...profileData, experience: updated });
                        }}
                        className="edit-textarea small"
                        rows="3"
                      />
                      <button
                        className="btn-danger"
                        onClick={() => removeExperience(idx)}
                      >
                        🗑️ Remove Experience
                      </button>
                    </div>
                  ) : (
                    <div className="experience-view">
                      <h3>{exp.title}</h3>
                      <p className="company">{exp.company}</p>
                      <p className="duration">
                        {exp.startDate} {exp.endDate && `- ${exp.endDate}`}
                      </p>
                      {exp.description && (
                        <p className="description">{exp.description}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isEditing && (
            <div className="add-experience-section">
              <h3>Add Experience</h3>
              <input
                type="text"
                placeholder="Job Title"
                value={newExperience.title}
                onChange={(e) =>
                  setNewExperience(prev => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                className="edit-input"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={newExperience.company}
                onChange={(e) =>
                  setNewExperience(prev => ({
                    ...prev,
                    company: e.target.value,
                  }))
                }
                className="edit-input"
              />
              <div className="date-inputs">
                <input
                  type="text"
                  placeholder="Start Date (e.g., Jan 2020)"
                  value={newExperience.startDate}
                  onChange={(e) =>
                    setNewExperience(prev => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                  className="edit-input"
                />
                <input
                  type="text"
                  placeholder="End Date (e.g., Present)"
                  value={newExperience.endDate}
                  onChange={(e) =>
                    setNewExperience(prev => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                  className="edit-input"
                />
              </div>
              <textarea
                placeholder="Job description (optional)"
                value={newExperience.description}
                onChange={(e) =>
                  setNewExperience(prev => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="edit-textarea"
                rows="3"
              />
              <button className="btn-primary" onClick={addExperience}>
                ➕ Add Experience
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
