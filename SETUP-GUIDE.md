# Gesture Flow - MongoDB Migration Setup Guide

## 🎯 Overview
This guide will help you migrate your Gesture Flow website from Replit's in-memory storage to your own server with MongoDB database integration.

## 📋 Prerequisites
- Node.js (version 16 or higher)
- MongoDB installed on your server
- Basic terminal/command line knowledge

## 🛠️ Step-by-Step Setup

### Step 1: Install Node.js
```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, download from: https://nodejs.org/
```

### Step 2: Install MongoDB

#### Option A: Local MongoDB Installation
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

#### Option B: MongoDB Atlas (Cloud)
1. Go to https://cloud.mongodb.com/
2. Create free account
3. Create new cluster
4. Get connection string

### Step 3: Project Setup
```bash
# Create project directory
mkdir gesture-flow-server
cd gesture-flow-server

# Copy your files:
# - index.html
# - login.html  
# - script.js
# - style.css
# - server-mongodb.js (the new server file)
# - package-mongodb.json (rename to package.json)
```

### Step 4: Install Dependencies
```bash
# Install required packages
npm install

# Or install manually:
npm install express bcrypt jsonwebtoken cors helmet express-rate-limit mongodb archiver
```

### Step 5: Environment Configuration
Create `.env` file in project root:
```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/gestureflow

# JWT Secret Key (Change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration  
PORT=5000
NODE_ENV=development

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gestureflow?retryWrites=true&w=majority
```

### Step 6: Start the Server
```bash
# Start the server
npm start

# Or for development with auto-reload:
npm run dev
```

## 🔧 MongoDB Database Structure

Your application will automatically create:

### Database: `gestureflow`
### Collection: `users`

#### User Document Structure:
```javascript
{
  _id: ObjectId("..."),
  fullName: "John Doe",
  email: "john@example.com", 
  password: "$2b$12$...", // Hashed with bcrypt
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  lastLogin: ISODate("2024-01-01T12:00:00Z"),
  isActive: true
}
```

## 🌐 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Protected Routes (Require JWT token)
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile
- `GET /api/stats` - Get user statistics

### Utility Routes
- `GET /api/health` - Check server & database health
- `GET /api/download` - Download source code

## 🔐 Security Features

### Password Security
- bcrypt hashing with 12 salt rounds
- Minimum 6 character requirement
- Secure password storage

### JWT Authentication
- 7-day token expiration
- Secure token generation
- Protected route middleware

### Request Security
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation

## 🧪 Testing Your Setup

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. User Registration
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com", 
    "password": "password123"
  }'
```

### 3. User Login
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🚀 Deployment Options

### Option 1: Local Server
- Run on your own machine/server
- Full control over environment
- Good for development and testing

### Option 2: VPS/Cloud Server
- DigitalOcean, AWS, Google Cloud
- Professional hosting
- Better performance and reliability

### Option 3: Replit (for development)
- Easy setup and sharing
- Built-in MongoDB support
- Good for prototyping

## 🔍 Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongodb

# Check if MongoDB is running
ps aux | grep mongo

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongodb.log
```

### Port Issues
```bash
# Check if port 5000 is available
netstat -tulpn | grep 5000

# Use different port in .env file
PORT=3000
```

### Permission Issues
```bash
# Make sure MongoDB has proper permissions
sudo chown -R mongodb:mongodb /var/lib/mongodb
sudo chown mongodb:mongodb /tmp/mongodb-*.sock
```

## 📊 Database Management

### View Users in MongoDB
```bash
# Connect to MongoDB shell
mongo

# Switch to gestureflow database
use gestureflow

# View all users
db.users.find().pretty()

# Count users
db.users.countDocuments()

# Find user by email
db.users.findOne({email: "test@example.com"})
```

### Backup Database
```bash
# Create backup
mongodump --db gestureflow --out ./backup

# Restore from backup
mongorestore --db gestureflow ./backup/gestureflow
```

## ✅ Success Indicators

When everything is working correctly, you should see:

1. **Console Output:**
   ```
   🚀 ================================
   🎯 Gesture Flow Server Started!
   🚀 ================================
   📍 Server: http://localhost:5000
   🌐 Network: http://0.0.0.0:5000
   📊 Database: MongoDB Connected
   🔐 Authentication: JWT Enabled
   ⚡ Environment: development
   🚀 ================================
   ```

2. **Website Functionality:**
   - Homepage loads with all animations
   - User registration creates database entries
   - User login authenticates against database
   - Protected routes require valid JWT tokens

## 🆘 Support

If you encounter issues:
1. Check console logs for error messages
2. Verify MongoDB is running
3. Check .env file configuration
4. Ensure all dependencies are installed
5. Verify Node.js version compatibility

## 🎉 Congratulations!

Once setup is complete, you'll have:
- ✅ Your beautiful website running on your own server
- ✅ MongoDB database storing user credentials securely  
- ✅ Professional authentication system
- ✅ Scalable architecture for future enhancements

Your website will look and function exactly the same as before, but now with persistent database storage instead of temporary memory storage!