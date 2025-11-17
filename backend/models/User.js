// ========================================
// USER MODEL - MongoDB Schema
// ========================================

// Import Mongoose
import mongoose from 'mongoose';

// ========================================
// USER SCHEMA - Database structure
// ========================================

const UserSchema = new mongoose.Schema({
  // ========================================
  // BASIC INFO
  // ========================================

  // User's first name
  firstName: {
    type: String,
    required: true,
    trim: true,
  },

  // User's last name
  lastName: {
    type: String,
    required: true,
    trim: true,
  },

  // User's email - unique and required
  email: {
    type: String,
    unique: true,
    required: true,
    lowercase: true,
    trim: true,
  },

  // User's password - hashed
  password: {
    type: String,
    required: true,
  },

  // ========================================
  // EMAIL VERIFICATION FIELDS
  // ========================================

  // 6-digit verification code (temporary)
  verificationCode: {
    type: String,
    default: null,
  },

  // When verification code was created (for expiry)
  codeCreatedAt: {
    type: Date,
    default: null,
  },

  // Is user's email verified?
  isVerified: {
    type: Boolean,
    default: false, // Start as unverified
  },

  // ========================================
  // ADMIN & ACCOUNT STATUS
  // ========================================

  // ✅ IS USER AN ADMIN?
  isAdmin: {
    type: Boolean,
    default: false, // Only set to true for admin users
  },

  // Is account active?
  isActive: {
    type: Boolean,
    default: true,
  },

  // Is account suspended?
  isSuspended: {
    type: Boolean,
    default: false,
  },

  // Reason for suspension (if any)
  suspensionReason: {
    type: String,
    default: null,
  },

  // ========================================
  // PROFILE FIELDS
  // ========================================

  // User's profile photo (Base64 or URL)
  profilePhoto: {
    type: String,
    default: null,
  },

  // User's cover photo (Base64 or URL)
  coverPhoto: {
    type: String,
    default: null,
  },

  // User's bio/description
  bio: {
    type: String,
    default: '',
  },

  // User's profession/title
  profession: {
    type: String,
    default: 'Professional',
  },

  // User's location
  location: {
    type: String,
    default: '',
  }, 

// User's professional headline
headline: {
  type: String,
  default: 'Professional',
},

// Skills array - array of skill strings
skills: [{
  type: String,
}],

// Experience array - array of job experiences
experience: [{
  title: {
    type: String,
  },
  company: {
    type: String,
  },
  startDate: {
    type: String,
  },
  endDate: {
    type: String,
  },
  description: {
    type: String,
  },
}],


  // ========================================
  // BRANDING FIELDS
  // ========================================

  // Selected brand theme
  brandTheme: {
    type: String,
    enum: ['professional', 'vibrant', 'nature', 'elegant', 'modern'],
    default: 'professional',
  },

  // ========================================
  // SOCIAL STATS
  // ========================================

  // Number of profile views
  profileViewers: {
    type: Number,
    default: 0,
  },

  // Number of post impressions
  postImpressions: {
    type: Number,
    default: 0,
  },

  // User's followers
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],

  // User is following
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],

  // ========================================
  // TIMESTAMPS
  // ========================================

  // When account was created
  createdAt: {
    type: Date,
    default: Date.now,
  },

  // When account was last updated
  updatedAt: {
    type: Date,
    default: Date.now,
  },

  // When user last logged in
  lastLogin: {
    type: Date,
    default: null,
  },
});

// ========================================
// MIDDLEWARE - Before saving
// ========================================

// Update the 'updatedAt' field before saving
UserSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// ========================================
// METHODS - Custom functions
// ========================================

// Method to check if code is still valid (10 minutes)
UserSchema.methods.isVerificationCodeValid = function () {
  if (!this.codeCreatedAt) return false;

  // Get current time
  const now = new Date();

  // Get code creation time
  const codeTime = new Date(this.codeCreatedAt);

  // Calculate difference in minutes
  const diffMinutes = (now - codeTime) / (1000 * 60);

  // Return true if less than 10 minutes old
  return diffMinutes < 10;
};

// Method to get user's full name
UserSchema.methods.getFullName = function () {
  return `${this.firstName} ${this.lastName}`;
};

// Method to get public user info (no sensitive data)
UserSchema.methods.getPublicInfo = function () {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    profilePhoto: this.profilePhoto,
    coverPhoto: this.coverPhoto,
    bio: this.bio,
    profession: this.profession,
    location: this.location,
    brandTheme: this.brandTheme,
    profileViewers: this.profileViewers,
    postImpressions: this.postImpressions,
    followers: this.followers.length,
    following: this.following.length,
    isAdmin: this.isAdmin, // ✅ ADD THIS
  };
};


// ========================================
// CREATE AND EXPORT MODEL
// ========================================

// Create User model from schema
const User = mongoose.model('User', UserSchema);

// Export for use in other files
export default User;
