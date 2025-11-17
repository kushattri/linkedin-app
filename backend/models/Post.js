// ========================================
// POST MODEL - MongoDB Schema
// ========================================

// Import Mongoose
import mongoose from 'mongoose';

// ========================================
// POST SCHEMA - Database structure
// ========================================

const PostSchema = new mongoose.Schema({
  // ========================================
  // MAIN CONTENT
  // ========================================

  // Post content/text
  content: {
    type: String,
    required: true,
    trim: true,
  },

  // Post author (reference to User)
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // ========================================
  // INTERACTIONS
  // ========================================

  // Users who liked the post
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],

  // Comments on the post
  comments: [{
    // Who commented
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // Comment text
    text: {
      type: String,
      required: true,
    },
    // When comment was created
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // ========================================
  // METADATA
  // ========================================

  // When post was created
  createdAt: {
    type: Date,
    default: Date.now,
  },

  // When post was last updated
  updatedAt: {
    type: Date,
    default: Date.now,
  },

  // Is post deleted?
  isDeleted: {
    type: Boolean,
    default: false,
  },

});

// ========================================
// MIDDLEWARE - Before saving
// ========================================

// Update the 'updatedAt' field before saving
PostSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// ========================================
// CREATE AND EXPORT MODEL
// ========================================

// Create Post model from schema
const Post = mongoose.model('Post', PostSchema);

// Export for use in other files
export default Post;
