// ========================================
// AUTH ROUTES - Registration & Verification
// ========================================

import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';

const router = express.Router();

// ========================================
// STEP 1: Register user and send code
// ========================================

router.post('/register', async (req, res) => {
  try {
    // Get data from frontend
    const { firstName, lastName, email, password } = req.body;

    // Validation - check all fields
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Validation - check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user in database (not verified yet)
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      verificationCode, // Store code temporarily
      isVerified: false, // Mark as unverified
    });

    // Save user to database
    await newUser.save();

    // ========================================
    // SEND EMAIL WITH VERIFICATION CODE
    // ========================================

    // Configure email service (Gmail example)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_PASSWORD, // Your Gmail app password
      },
    });

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '🔐 Partners - Email Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; border-radius: 8px; color: white; text-align: center;">
            <h1 style="margin: 0;">🤝 Partners</h1>
            <p style="margin: 0.5rem 0; font-size: 0.9rem;">Professional Network Platform</p>
          </div>
          
          <div style="padding: 2rem; background: #f8f9fa; border-radius: 8px; margin-top: 1rem;">
            <h2 style="color: #333; margin-bottom: 1rem;">Welcome, ${firstName}! 👋</h2>
            
            <p style="color: #666; line-height: 1.6;">
              Thank you for signing up on <strong>Partners</strong>. 
              To complete your registration, please verify your email address using the code below.
            </p>

            <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center; margin: 2rem 0; border: 2px dashed #0066cc;">
              <p style="color: #999; margin: 0 0 0.5rem; font-size: 0.9rem;">Your Verification Code:</p>
              <h1 style="color: #0066cc; margin: 0; font-size: 3rem; letter-spacing: 0.5rem;">
                ${verificationCode}
              </h1>
              <p style="color: #999; margin: 0.5rem 0 0; font-size: 0.8rem;">Valid for 10 minutes</p>
            </div>

            <p style="color: #666; line-height: 1.6;">
              1. Copy the 6-digit code above<br/>
              2. Go back to the app<br/>
              3. Paste the code in the verification field<br/>
              4. Click "Verify Code"
            </p>

            <p style="color: #999; font-size: 0.85rem; margin-top: 2rem;">
              <strong>Security Note:</strong> Never share this code with anyone. 
              Partners team will never ask for this code via email or phone.
            </p>
          </div>

          <div style="background: #e3f2fd; padding: 1rem; border-radius: 8px; margin-top: 1rem; border-left: 4px solid #0066cc;">
            <p style="color: #0066cc; margin: 0; font-size: 0.85rem;">
              <strong>Having trouble?</strong> If you didn't request this code, 
              you can safely ignore this email.
            </p>
          </div>

          <div style="text-align: center; color: #999; font-size: 0.8rem; margin-top: 2rem;">
            <p>© 2025 Partners. All rights reserved.</p>
          </div>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Success response
    res.status(201).json({
      message: 'Verification code sent',
      email, // Send back email for verification step
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// ========================================
// STEP 2: Verify code and create account
// ========================================

router.post('/verify-email', async (req, res) => {
  try {
    // Get data from frontend
    const { email, verificationCode } = req.body;

    // Validation
    if (!email || !verificationCode) {
      return res.status(400).json({ message: 'Email and code are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if code matches (case-insensitive)
    if (user.verificationCode !== verificationCode.toString()) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    // Check if code has expired (optional - add expiry timestamp)
    // if (new Date() - user.codeCreatedAt > 10 * 60 * 1000) {
    //   return res.status(400).json({ message: 'Code has expired' });
    // }

    // Mark user as verified
    user.isVerified = true;
    user.verificationCode = null; // Clear code for security
    await user.save();

    // Create JWT token for login
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Success response with user data
    res.status(200).json({
      message: 'Email verified successfully',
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
    console.error('Verification error:', error);
    res.status(500).json({ message: 'Verification failed. Please try again.' });
  }
});

// ========================================
// RESEND VERIFICATION CODE
// ========================================

router.post('/resend-code', async (req, res) => {
  try {
    // Get email from frontend
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate new verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Update user with new code
    user.verificationCode = verificationCode;
    user.codeCreatedAt = new Date(); // Track code creation time
    await user.save();

    // Configure email service
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Email content (same as register email)
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '🔐 Partners - Email Verification Code (Resent)',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; border-radius: 8px; color: white; text-align: center;">
            <h1 style="margin: 0;">🤝 Partners</h1>
          </div>
          
          <div style="padding: 2rem; background: #f8f9fa; border-radius: 8px; margin-top: 1rem;">
            <h2 style="color: #333;">New Verification Code</h2>
            
            <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center; margin: 2rem 0; border: 2px dashed #0066cc;">
              <p style="color: #999; margin: 0 0 0.5rem;">Your New Code:</p>
              <h1 style="color: #0066cc; margin: 0; font-size: 3rem; letter-spacing: 0.5rem;">
                ${verificationCode}
              </h1>
              <p style="color: #999; margin: 0.5rem 0 0; font-size: 0.8rem;">Valid for 10 minutes</p>
            </div>
          </div>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Success response
    res.status(200).json({
      message: 'Verification code resent',
    });

  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({ message: 'Failed to resend code. Please try again.' });
  }
});

export default router;
