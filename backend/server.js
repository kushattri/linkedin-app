// ========================================
// COMPLETE BACKEND SERVER - FULL CODE
// ========================================

// IMPORTS
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import jsonwebtoken from 'jsonwebtoken';
import nodemailer from 'nodemailer'; 
import Groq from 'groq-sdk'; // ⬆️ ADD AT THE VERY TOP OF FILE


// Load environment variables
dotenv.config();

// Import models
import User from './models/User.js';
import Post from './models/Post.js';

// ========================================
// EXPRESS SETUP
// ========================================

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ========================================
// MONGODB CONNECTION
// ========================================

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/paartnership')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

// ========================================
// AUTH ROUTES - REGISTRATION
// ========================================

// REGISTER - Send verification code (NO DATABASE SAVE YET!)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validation - check all fields
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: '❌ All fields are required' });
    }

    // Validation - check password length
    if (password.length < 6) {
      return res.status(400).json({ message: '❌ Password must be at least 6 characters' });
    }

    // ✅ IMPORTANT: Only check VERIFIED users!
    const existingVerifiedUser = await User.findOne({ email, isVerified: true });
    if (existingVerifiedUser) {
      return res.status(400).json({ message: '❌ Email already registered' });
    }

    // Delete any old unverified accounts with this email (cleanup)
    await User.deleteMany({ email, isVerified: false });

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create new UNVERIFIED user in database
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      verificationCode,
      codeCreatedAt: new Date(),
      isVerified: false,
    });

    // Save to database (but still unverified)
    await newUser.save();

    // ========================================
    // SEND EMAIL WITH VERIFICATION CODE
    // ========================================

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '🔐 Paartnership - Email Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; border-radius: 8px; color: white; text-align: center;">
            <h1 style="margin: 0;">🤝 Paartnership</h1>
            <p style="margin: 0.5rem 0; font-size: 0.9rem;">Professional Network Platform</p>
          </div>
          
          <div style="padding: 2rem; background: #f8f9fa; border-radius: 8px; margin-top: 1rem;">
            <h2 style="color: #333; margin-bottom: 1rem;">Welcome, ${firstName}! 👋</h2>
            
            <p style="color: #666; line-height: 1.6;">
              Thank you for signing up on <strong>Paartnership</strong>. 
              To complete your registration, please verify your email address using the code below.
            </p>

            <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center; margin: 2rem 0; border: 2px dashed #0066cc;">
              <p style="color: #999; margin: 0 0 0.5rem; font-size: 0.9rem;">Your Verification Code:</p>
              <h1 style="color: #0066cc; margin: 0; font-size: 3rem; letter-spacing: 0.5rem;">
                ${verificationCode}
              </h1>
              <p style="color: #999; margin: 0.5rem 0 0; font-size: 0.8rem;">Valid for 10 minutes</p>
            </div>

            <p style="color: #666; line-height: 1.6; background: #fff3cd; padding: 1rem; border-radius: 6px; border-left: 4px solid #ffc107;">
              <strong>⚠️ Important:</strong> You MUST verify your email to complete registration. 
              If you don't verify within 10 minutes, you'll need to register again.
            </p>

            <p style="color: #999; font-size: 0.85rem; margin-top: 2rem;">
              © 2025 Paartnership. All rights reserved.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: 'Verification code sent to your email',
      email,
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ message: '❌ Registration failed. Please try again.' });
  }
});

// ========================================
// AUTH ROUTES - VERIFY EMAIL
// ========================================

// VERIFY EMAIL - Mark user as VERIFIED
app.post('/api/auth/verify-email', async (req, res) => {
  try {
    const { email, verificationCode } = req.body;

    if (!email || !verificationCode) {
      return res.status(400).json({ message: '❌ Email and code are required' });
    }

    // Find UNVERIFIED user by email
    const user = await User.findOne({ email, isVerified: false });

    if (!user) {
      return res.status(404).json({ message: '❌ Registration not found or already verified' });
    }

    // Check if code is still valid (10 minutes)
    const now = new Date();
    const codeTime = new Date(user.codeCreatedAt);
    const diffMinutes = (now - codeTime) / (1000 * 60);

    if (diffMinutes > 10) {
      // Code expired - delete the user record
      await User.deleteOne({ _id: user._id });
      return res.status(400).json({ message: '❌ Code expired. Please register again.' });
    }

    // Check code matches
    if (user.verificationCode !== verificationCode.toString()) {
      return res.status(400).json({ message: '❌ Invalid verification code' });
    }

    // ✅ MARK USER AS VERIFIED!
    // ✅ MARK USER AS VERIFIED!
user.isVerified = true;
user.verificationCode = null;
user.codeCreatedAt = null;
await user.save();

// ========================================
// SEND CONGRATULATIONS EMAIL
// ========================================

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const congratsEmail = {
  from: process.env.EMAIL_USER,
  to: email,
  subject: '🎉 Welcome to Paartnership - Your Account is Verified!',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 3rem 2rem; border-radius: 8px 8px 0 0; color: white; text-align: center;">
        <h1 style="margin: 0; font-size: 2.5rem;">🎉</h1>
        <h2 style="margin: 1rem 0 0 0; font-size: 1.8rem;">Welcome to Paartnership!</h2>
        <p style="margin: 0.5rem 0 0 0; font-size: 1.1rem; opacity: 0.95;">Your account is now verified</p>
      </div>

      <!-- Main Content -->
      <div style="padding: 2rem; background: #f8f9fa; border-radius: 0 0 8px 8px;">
        <!-- Greeting -->
        <h3 style="color: #333; margin-top: 0;">Hi ${user.firstName}! 👋</h3>
        
        <p style="color: #666; line-height: 1.8; font-size: 1rem;">
          Congratulations! Your email has been verified successfully, and your account is now fully active.
        </p>

        <!-- Features List -->
        <div style="background: white; padding: 1.5rem; border-radius: 8px; margin: 2rem 0; border-left: 4px solid #667eea;">
          <h4 style="color: #333; margin-top: 0;">🚀 You can now:</h4>
          <ul style="color: #666; line-height: 2; padding-left: 1.5rem;">
            <li>✅ Create and share posts with your network</li>
            <li>✅ Connect with professionals in your industry</li>
            <li>✅ Customize your professional branding</li>
            <li>✅ Upload profile photos and cover images</li>
            <li>✅ Like and comment on other posts</li>
            <li>✅ Build your professional network</li>
            <li>✅ Get AI-powered suggestions for your content</li>
          </ul>
        </div>

        <!-- Account Details -->
        <div style="background: #f0f8ff; padding: 1.5rem; border-radius: 8px; margin: 2rem 0; border: 1px solid #0066cc;">
          <h4 style="color: #0066cc; margin-top: 0;">📋 Your Account Details:</h4>
          <p style="color: #333; margin: 0.5rem 0;">
            <strong>Name:</strong> ${user.firstName} ${user.lastName}
          </p>
          <p style="color: #333; margin: 0.5rem 0;">
            <strong>Email:</strong> ${email}
          </p>
          <p style="color: #333; margin: 0.5rem 0;">
            <strong>Account Status:</strong> <span style="color: #27ae60; font-weight: bold;">✅ Verified</span>
          </p>
        </div>

        <!-- Call to Action -->
        <div style="text-align: center; margin: 2rem 0;">
          <a href="http://localhost:3000" style="display: inline-block; background: #667eea; color: white; padding: 0.75rem 2rem; border-radius: 20px; text-decoration: none; font-weight: 600; font-size: 1rem; transition: all 0.3s;">
            Go to Your Dashboard
          </a>
        </div>

        <!-- Getting Started Guide -->
        <div style="background: white; padding: 1.5rem; border-radius: 8px; margin: 2rem 0;">
          <h4 style="color: #333; margin-top: 0;">📚 Getting Started:</h4>
          <ol style="color: #666; line-height: 2; padding-left: 1.5rem;">
            <li><strong>Complete Your Profile:</strong> Add a profile photo and cover image</li>
            <li><strong>Write Your First Post:</strong> Share your thoughts or professional update</li>
            <li><strong>Connect with Others:</strong> Find and network with professionals</li>
            <li><strong>Customize Your Brand:</strong> Choose your preferred theme</li>
            <li><strong>Engage:</strong> Like, comment, and build relationships</li>
          </ol>
        </div>

        <!-- Support -->
        <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin: 2rem 0; border-left: 4px solid #ffc107;">
          <p style="color: #856404; margin: 0;">
            <strong>Need Help?</strong> If you have any questions or need assistance, our support team is here to help. Contact us anytime!
          </p>
        </div>

        <!-- Tips -->
        <div style="background: white; padding: 1.5rem; border-radius: 8px; margin: 2rem 0; border: 1px solid #e0e0e0;">
          <h4 style="color: #333; margin-top: 0;">💡 Pro Tips:</h4>
          <ul style="color: #666; line-height: 1.8; padding-left: 1.5rem; margin: 0;">
            <li>Use AI Assistant for better post ideas</li>
            <li>Regular posting increases your visibility</li>
            <li>Engage with community posts to grow your network</li>
            <li>Keep your profile information up to date</li>
            <li>Use professional photos for better impressions</li>
          </ul>
        </div>

        <!-- Social Proof -->
        <div style="background: #e3f2fd; padding: 1rem; border-radius: 8px; margin: 2rem 0; text-align: center;">
          <p style="color: #0066cc; margin: 0; font-weight: 600;">
            Join thousands of professionals building their network on Paartnership! 🌟
          </p>
        </div>

        <!-- Security Notice -->
        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin: 2rem 0; border-left: 4px solid #999;">
          <p style="color: #666; margin: 0; font-size: 0.9rem;">
            <strong>Security Note:</strong> Never share your password with anyone. We will never ask for your password via email.
          </p>
        </div>

        <!-- Closing -->
        <p style="color: #666; line-height: 1.8; margin-top: 2rem;">
          We're excited to have you on board! Start building your professional network today.
        </p>

        <p style="color: #999; font-size: 0.9rem; margin-bottom: 0;">
          Best regards,<br/>
          <strong>The Paartnership Team</strong><br/>
          Professional Network Platform
        </p>
      </div>

      <!-- Footer -->
      <div style="background: #f0f0f0; padding: 1.5rem; text-align: center; color: #666; font-size: 0.85rem;">
        <p style="margin: 0;">
          © 2025 Paartnership. All rights reserved.<br/>
          <a href="#" style="color: #0066cc; text-decoration: none;">Privacy Policy</a> | 
          <a href="#" style="color: #0066cc; text-decoration: none;">Terms of Service</a>
        </p>
      </div>
    </div>
  `,
};

// Send congratulations email
try {
  await transporter.sendMail(congratsEmail);
  console.log('✅ Congratulations email sent to ' + email);
} catch (emailError) {
  console.error('⚠️ Failed to send congratulations email:', emailError);
  // Don't fail the verification if email fails - user is already verified
}

// Create JWT token
const token = jsonwebtoken.sign(

      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_secret_key',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: '✅ Email verified successfully! Account created.',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isVerified: user.isVerified,
      },
    });

  } catch (error) {
    console.error('❌ Verification error:', error);
    res.status(500).json({ message: '❌ Verification failed. Please try again.' });
  }
});

// ========================================
// AUTH ROUTES - RESEND CODE
// ========================================

// RESEND CODE - Delete old, create new
app.post('/api/auth/resend-code', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: '❌ Email is required' });
    }

    // Find UNVERIFIED user
    const user = await User.findOne({ email, isVerified: false });

    if (!user) {
      return res.status(404).json({ message: '❌ Registration not found' });
    }

    // Generate NEW verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Update user with NEW code and timestamp
    user.verificationCode = verificationCode;
    user.codeCreatedAt = new Date();
    await user.save();

    // Configure email
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '🔐 Paartnership - New Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; border-radius: 8px; color: white; text-align: center;">
            <h1 style="margin: 0;">🤝 Paartnership</h1>
          </div>
          
          <div style="padding: 2rem; background: #f8f9fa; border-radius: 8px; margin-top: 1rem;">
            <h2 style="color: #333;">New Verification Code</h2>
            
            <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center; margin: 2rem 0; border: 2px dashed #0066cc;">
              <h1 style="color: #0066cc; margin: 0; font-size: 3rem; letter-spacing: 0.5rem;">
                ${verificationCode}
              </h1>
              <p style="color: #999; margin: 0.5rem 0 0; font-size: 0.8rem;">Valid for 10 minutes</p>
            </div>

            <p style="color: #666; line-height: 1.6;">
              Use this code to complete your email verification.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({
      message: '✅ New verification code sent to your email',
    });

  } catch (error) {
    console.error('❌ Resend error:', error);
    res.status(500).json({ message: '❌ Failed to resend code' });
  }
});

// ========================================
// AUTH ROUTES - LOGIN
// ========================================

// LOGIN - Only verified users can login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: '❌ Email and password required' });
    }

    // Find VERIFIED user only
    const user = await User.findOne({ email, isVerified: true });

    if (!user) {
      return res.status(401).json({ message: '❌ Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: '❌ Invalid email or password' });
    }

    // Create JWT token
    const token = jsonwebtoken.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_secret_key',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: '✅ Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isVerified: user.isVerified,
      },
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: '❌ Login failed' });
  }
});

// ========================================
// POSTS ROUTES
// ========================================

// GET ALL POSTS
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'firstName lastName')
      .populate('likes', 'firstName lastName')
      .populate('comments.user', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json(posts);
  } catch (error) {
    console.error('❌ Error fetching posts:', error);
    res.status(500).json({ message: '❌ Error fetching posts' });
  }
});

// CREATE POST
app.post('/api/posts', async (req, res) => {
  try {
    const { content } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: '❌ Unauthorized' });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    const post = new Post({
      content,
      author: decoded.userId,
    });

    await post.save();
    await post.populate('author', 'firstName lastName');

    res.status(201).json(post);
  } catch (error) {
    console.error('❌ Error creating post:', error);
    res.status(500).json({ message: '❌ Error creating post' });
  }
});

// LIKE POST
app.post('/api/posts/:postId/like', async (req, res) => {
  try {
    const { postId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: '❌ Unauthorized' });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    const post = await Post.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: '❌ Post not found' });
    }

    // Toggle like
    if (post.likes.includes(decoded.userId)) {
      post.likes = post.likes.filter(id => id.toString() !== decoded.userId);
    } else {
      post.likes.push(decoded.userId);
    }

    await post.save();
    await post.populate('author', 'firstName lastName');
    await post.populate('likes', 'firstName lastName');

    res.json(post);
  } catch (error) {
    console.error('❌ Error liking post:', error);
    res.status(500).json({ message: '❌ Error liking post' });
  }
});

// COMMENT ON POST
app.post('/api/posts/:postId/comment', async (req, res) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: '❌ Unauthorized' });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    const post = await Post.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: '❌ Post not found' });
    }

    post.comments.push({
      user: decoded.userId,
      text,
    });

    await post.save();
    await post.populate('author', 'firstName lastName');
    await post.populate('comments.user', 'firstName lastName');

    res.json(post);
  } catch (error) {
    console.error('❌ Error adding comment:', error);
    res.status(500).json({ message: '❌ Error adding comment' });
  }
});

// ========================================
// TEST ROUTE
// ========================================

app.get('/api/test', (req, res) => {
  res.json({ message: '✅ Server is running!' });
});

// ========================================
// AI ASSISTANT ROUTES - Using Groq API
// ========================================


// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// AI CHAT ENDPOINT
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: '❌ Please enter a message' });
    }

    if (!process.env.GROQ_API_KEY) {
      console.error('❌ GROQ_API_KEY not set in .env');
      return res.status(500).json({ 
        message: '❌ AI service not configured. Please add GROQ_API_KEY to .env' 
      });
    }

    const messages = [
      {
        role: 'system',
        content: `You are an AI Assistant for Paartnership - a professional networking platform. 
Your role is to help users with:
- Career advice and professional growth
- Networking strategies
- Coding and technical skills
- Productivity tips
- Professional development
- Job search guidance

Be friendly, professional, and provide actionable advice. Keep responses concise and helpful.`,
      },
      ...(conversationHistory || []),
      {
        role: 'user',
        content: message,
      },
    ];

    console.log('🤖 AI Request:', message);

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: 'llama-3.1-8b-instant',
      temperature: 0.7,
      max_tokens: 1024,
      top_p: 1,
    });

    const aiResponse = chatCompletion.choices[0]?.message?.content || 'No response';

    console.log('✅ AI Response:', aiResponse);

    res.status(200).json({
      message: '✅ AI response generated',
      response: aiResponse,
      conversationHistory: [
        ...(conversationHistory || []),
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse },
      ],
    });

  } catch (error) {
    console.error('❌ AI Chat Error:', error);
    
    let errorMessage = '❌ Failed to get AI response';
    if (error.message.includes('API key')) {
      errorMessage = '❌ AI API key not configured';
    } else if (error.message.includes('rate')) {
      errorMessage = '❌ Too many requests. Please wait and try again.';
    }

    res.status(500).json({ 
      message: errorMessage,
      details: error.message 
    });
  }
});

// GET AI SUGGESTIONS
app.post('/api/ai/suggest', async (req, res) => {
  try {
    const { type, context } = req.body;

    if (!type || !context) {
      return res.status(400).json({ message: '❌ Type and context required' });
    }

    let prompt = '';

    switch (type) {
      case 'bio':
        prompt = `Create a professional bio for a Paartnership user based on this context: ${context}. Keep it concise (2-3 sentences), professional, and engaging.`;
        break;
      case 'post':
        prompt = `Suggest a professional post for a Paartnership user. Topic: ${context}. Make it engaging, professional, and suitable for a networking platform.`;
        break;
      case 'headline':
        prompt = `Create a professional headline for a Paartnership user. Current role/info: ${context}. Keep it concise (5-8 words) and impactful.`;
        break;
      default:
        return res.status(400).json({ message: '❌ Invalid suggestion type' });
    }

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant',
      temperature: 0.7,
      max_tokens: 256,
    });

    const suggestion = chatCompletion.choices[0]?.message?.content;

    res.status(200).json({
      message: '✅ Suggestion generated',
      suggestion,
    });

  } catch (error) {
    console.error('❌ Suggestion Error:', error);
    res.status(500).json({ message: '❌ Failed to generate suggestion' });
  }
});


// ========================================
// AUTO-CLEANUP - Delete expired unverified registrations
// ========================================

setInterval(async () => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const result = await User.deleteMany({
      isVerified: false,
      codeCreatedAt: { $lt: oneHourAgo }
    });
    if (result.deletedCount > 0) {
      console.log(`✅ Cleaned up ${result.deletedCount} expired registrations`);
    }
  } catch (err) {
    console.error('❌ Cleanup error:', err);
  }
}, 3600000); // Run every hour

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

// ========================================
// ADMIN ROUTES - USER MANAGEMENT
// ========================================

// Middleware to verify admin token
const verifyAdminToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: '❌ No token provided' });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    // Check if user is admin (for now, you can add isAdmin field to User model)
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: '❌ Invalid token' });
  }
};

// GET ALL USERS - Admin only
app.get('/api/admin/users', verifyAdminToken, async (req, res) => {
  try {
    // Get all users (you can add pagination later)
    const users = await User.find({}, '-password'); // Exclude password
    
    const usersList = users.map(user => ({
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      profession: user.profession || 'Professional',
    }));

    res.status(200).json({
      message: '✅ Users retrieved successfully',
      count: usersList.length,
      users: usersList,
    });

  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ message: '❌ Failed to fetch users' });
  }
});

// DELETE USER - Admin only
app.delete('/api/admin/users/:userId', verifyAdminToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Validation - check if userId is valid
    if (!userId) {
      return res.status(400).json({ message: '❌ User ID is required' });
    }

    // Find the user to delete
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    // Store user info before deleting (for logging)
    const deletedUserInfo = {
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
    };

    // Delete all posts by this user
    await Post.deleteMany({ author: userId });

    // Delete the user
    await User.findByIdAndDelete(userId);

    console.log(`✅ Admin deleted user: ${deletedUserInfo.name} (${deletedUserInfo.email})`);

    res.status(200).json({
      message: '✅ User deleted successfully',
      deletedUser: deletedUserInfo,
    });

  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ message: '❌ Failed to delete user' });
  }
});

// SUSPEND USER - Admin only
app.put('/api/admin/users/:userId/suspend', verifyAdminToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    if (!userId) {
      return res.status(400).json({ message: '❌ User ID is required' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    // Suspend user
    user.isSuspended = true;
    user.suspensionReason = reason || 'Suspended by admin';
    await user.save();

    res.status(200).json({
      message: '✅ User suspended successfully',
      user: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        isSuspended: user.isSuspended,
      },
    });

  } catch (error) {
    console.error('❌ Error suspending user:', error);
    res.status(500).json({ message: '❌ Failed to suspend user' });
  }
});

// UNSUSPEND USER - Admin only
app.put('/api/admin/users/:userId/unsuspend', verifyAdminToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: '❌ User ID is required' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    // Unsuspend user
    user.isSuspended = false;
    user.suspensionReason = null;
    await user.save();

    res.status(200).json({
      message: '✅ User unsuspended successfully',
      user: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        isSuspended: user.isSuspended,
      },
    });

  } catch (error) {
    console.error('❌ Error unsuspending user:', error);
    res.status(500).json({ message: '❌ Failed to unsuspend user' });
  }
});

// ADMIN STATS - Get dashboard stats
app.get('/api/admin/stats', verifyAdminToken, async (req, res) => {
  try {
    // Count total users
    const totalUsers = await User.countDocuments();
    
    // Count verified users
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    
    // Count unverified users
    const unverifiedUsers = await User.countDocuments({ isVerified: false });
    
    // Count suspended users
    const suspendedUsers = await User.countDocuments({ isSuspended: true });
    
    // Count total posts
    const totalPosts = await Post.countDocuments();

    res.status(200).json({
      message: '✅ Stats retrieved successfully',
      stats: {
        totalUsers,
        verifiedUsers,
        unverifiedUsers,
        suspendedUsers,
        totalPosts,
        activeUsers: verifiedUsers - suspendedUsers,
      },
    });

  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({ message: '❌ Failed to fetch stats' });
  }
});

// ========================================
// PROFILE ROUTES
// ========================================

// GET USER PROFILE
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ message: '❌ User not found' });
    }

    res.json({
      firstName: user.firstName,
      lastName: user.lastName,
      headline: user.headline,
      bio: user.bio,
      location: user.location,
      profilePhoto: user.profilePhoto,
      coverPhoto: user.coverPhoto,
      skills: user.skills || [],
      experience: user.experience || [],
    });
  } catch (error) {
    res.status(500).json({ message: '❌ Error fetching profile' });
  }
});

// UPDATE USER PROFILE
app.put('/api/profile/update', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: '❌ Unauthorized' });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    const user = await User.findByIdAndUpdate(
      decoded.userId,
      {
        $set: req.body,
        updatedAt: new Date(),
      },
      { new: true }
    );

    res.json({
      message: '✅ Profile updated successfully',
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        headline: user.headline,
        bio: user.bio,
        location: user.location,
      },
    });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    res.status(500).json({ message: '❌ Error updating profile' });
  }
});
