const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

// MongoDB Configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gestureflow';
let db;
let usersCollection;

// Connect to MongoDB
async function connectToDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    
    const client = new MongoClient(MONGODB_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      }
    });
    
    await client.connect();
    db = client.db('gestureflow');
    usersCollection = db.collection('users');
    
    // Create indexes for better performance
    await usersCollection.createIndex({ email: 1 }, { unique: true });
    
    console.log('✅ Successfully connected to MongoDB');
    console.log('📊 Database: gestureflow');
    console.log('📋 Collection: users');
    
    // Test the connection
    await client.db("admin").command({ ping: 1 });
    console.log("🏓 Pinged MongoDB deployment. Connection is active!");
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('💡 Make sure MongoDB is running and connection string is correct');
    process.exit(1);
  }
}

// Trust proxy for rate limiting (required for deployment environments)
app.set('trust proxy', 1);

// Middleware
app.use(helmet({
  contentSecurityPolicy: false // Allow inline styles for the website
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting - Prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use(limiter);

// Serve static files (HTML, CSS, JS)
app.use(express.static('.'));

// API Routes

// User Registration Endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    
    // Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    
    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create user document
    const newUser = {
      fullName: fullName.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date(),
      lastLogin: null,
      isActive: true
    };
    
    // Insert user into database
    const result = await usersCollection.insertOne(newUser);
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: result.insertedId,
        email: newUser.email, 
        fullName: newUser.fullName 
      }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    console.log(`✅ New user registered: ${newUser.email}`);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: { 
        id: result.insertedId,
        fullName: newUser.fullName, 
        email: newUser.email,
        createdAt: newUser.createdAt
      }
    });
    
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// User Login Endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    // Find user in database
    const user = await usersCollection.findOne({ 
      email: email.toLowerCase(),
      isActive: true 
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Update last login time
    await usersCollection.updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } }
    );
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email, 
        fullName: user.fullName 
      }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    console.log(`✅ User logged in: ${user.email}`);
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { 
        id: user._id,
        fullName: user.fullName, 
        email: user.email,
        lastLogin: user.lastLogin
      }
    });
    
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Token verification middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Protected Routes

// Get user profile
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = await usersCollection.findOne(
      { _id: req.user.userId },
      { projection: { password: 0 } } // Exclude password from response
    );
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
    
  } catch (error) {
    console.error('❌ Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    await db.admin().ping();
    
    res.json({
      success: true,
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

// Default route - serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server after connecting to database
async function startServer() {
  try {
    // Connect to MongoDB first
    await connectToDatabase();
    
    // Start the Express server
    app.listen(PORT, '0.0.0.0', () => {
      console.log('\n🚀 ================================');
      console.log('🎯 Gesture Flow Server Started!');
      console.log('🚀 ================================');
      console.log(`📍 Server: http://localhost:${PORT}`);
      console.log(`🌐 Network: http://0.0.0.0:${PORT}`);
      console.log(`📊 Database: MongoDB Connected`);
      console.log(`🔐 Authentication: JWT Enabled`);
      console.log(`⚡ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('🚀 ================================\n');
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the application
startServer();