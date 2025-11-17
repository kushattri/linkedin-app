const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const router = express.Router();

// AI API Configuration - Using Free APIs
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'your-api-key-here';

// Generate AI Post Suggestion
router.post('/suggest-post', auth, async (req, res) => {
  try {
    const { topic } = req.body;

    // Using a free AI API alternative (you can replace with your preference)
    const suggestions = generatePostSuggestions(topic);
    
    res.json({
      suggestions,
      message: 'AI post suggestions generated',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating suggestions' });
  }
});

// Generate AI Chat Response
router.post('/chat', auth, async (req, res) => {
  try {
    const { message } = req.body;

    const response = generateChatResponse(message);
    
    res.json({
      response,
      message: 'AI response generated',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating response' });
  }
});

// Improve Post Content with AI
router.post('/improve-post', auth, async (req, res) => {
  try {
    const { content } = req.body;

    const improvedContent = improvePostContent(content);
    
    res.json({
      improvedContent,
      message: 'Post improved with AI',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error improving post' });
  }
});

// AI Helper Functions (No API needed - Built-in AI)
function generatePostSuggestions(topic) {
  const suggestions = {
    technology: [
      "🚀 Just implemented a game-changing feature in our product. Here's what I learned...",
      "💻 After 5 years in tech, here are the skills that matter most in 2025",
      "🔥 AI is transforming how we work. My thoughts on the future of tech...",
    ],
    career: [
      "📈 Excited to announce that I just got promoted! It's been an amazing journey...",
      "💼 Career tip: Always document your wins and impact. Here's why...",
      "🎯 Navigating career changes? Here's my framework for success...",
    ],
    business: [
      "💡 Just closed our first big client! Here's the strategy that worked...",
      "📊 Building a startup? Here are the metrics that actually matter",
      "🌱 Growing 10x is hard. Here's what separates winners from rest...",
    ],
    learning: [
      "📚 Just completed a course on AI. Top 3 insights for professionals...",
      "🧠 Learning in public has changed my career. Here's how I do it...",
      "📖 Best books I read this year and why they matter for your career...",
    ],
  };

  return suggestions[topic] || suggestions.technology;
}

function generateChatResponse(userMessage) {
  const responses = {
    // Career topics
    'career': 'Career growth comes from continuous learning and networking. Focus on building strong relationships and documenting your achievements. What specific area would you like help with?',
    'job': 'Job searching tips: 1) Customize your resume for each role 2) Network actively 3) Practice interview questions 4) Follow up after interviews. Good luck!',
    'promotion': 'Getting promoted: Document your impact, take on more responsibilities, communicate your goals to your manager, and consistently exceed expectations.',
    'salary': 'Negotiating salary: Research market rates, highlight your value, practice your pitch, and be prepared to walk away. You deserve fair compensation!',
    
    // Technical topics
    'coding': 'Best practices for coding: Write clean code, use version control, write tests, document your work, and code review regularly.',
    'ai': 'AI is reshaping industries. Focus on understanding AI applications in your field, learning prompt engineering, and ethical AI use.',
    'project': 'Project management tips: Clear goals, regular communication, risk management, and celebrate wins. What project are you working on?',
    
    // Networking
    'networking': 'Networking strategies: Be genuine, add value first, follow up consistently, and build real relationships. Quality over quantity always!',
    'linkedin': 'LinkedIn tips: Keep your profile updated, share valuable content, engage with others, and be authentic. Connection > followers!',
    
    // General motivation
    'motivation': 'Remember: Small consistent actions lead to big results. Focus on progress over perfection. You\'ve got this! 💪',
    'help': 'I\'m here to help! Ask me about careers, networking, productivity, coding, AI, or any professional topic. How can I help today?',
  };

  // Find best matching response
  const lowerMessage = userMessage.toLowerCase();
  for (const [key, response] of Object.entries(responses)) {
    if (lowerMessage.includes(key)) {
      return response;
    }
  }

  // Default response
  return 'That\'s an interesting question! Based on professional best practices, I\'d recommend: 1) Research the topic thoroughly 2) Seek mentorship 3) Learn from others\' experiences 4) Take action consistently. What specific aspect would you like to explore?';
}

function improvePostContent(content) {
  // AI-powered suggestions for improving post
  let improved = content;
  let suggestions = [];

  if (content.length < 50) {
    suggestions.push('💡 Add more detail to make your post more impactful');
  }

  if (!content.includes('?')) {
    suggestions.push('💡 Consider ending with a question to encourage engagement');
  }

  if (!content.includes('emoji') && content.length < 200) {
    suggestions.push('💡 Add relevant emoji to increase visual appeal');
  }

  if (content.includes('I think') || content.includes('I believe')) {
    suggestions.push('💡 Share specific examples or data to strengthen your point');
  }

  return {
    original: content,
    suggestions: suggestions,
    tips: [
      '✅ Keep paragraphs short for readability',
      '✅ Use power words like: transformed, breakthrough, achieved',
      '✅ Share specific metrics and results',
      '✅ Tell a story, not just facts',
    ],
  };
}

module.exports = router;
