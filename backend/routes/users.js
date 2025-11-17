const express = require('express');
const User = require('../models/User');
const authenticate = require('../middleware/auth');

const router = express.Router();

// GET user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('❌ Error fetching profile:', error);
    res.status(500).json({ message: '❌ Error fetching profile', error: error.message });
  }
});

// UPDATE user profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { firstName, lastName, headline, bio, location, profilePhoto, coverPhoto, skills, experience } = req.body;
    
    // Update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        headline: headline || 'Professional',
        bio: bio || undefined,
        location: location || undefined,
        profilePhoto: profilePhoto || undefined,
        coverPhoto: coverPhoto || undefined,
        skills: skills || [],
        experience: experience || [],
      },
      { new: true, runValidators: false }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    console.log('✅ Profile updated successfully');
    res.status(200).json({
      message: '✅ Profile updated successfully',
      user,
    });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    res.status(500).json({ 
      message: '❌ Failed to update profile', 
      error: error.message 
    });
  }
});

module.exports = router;
