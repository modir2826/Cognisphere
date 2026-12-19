const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const sessionRoutes = require('./routes/session');
const cognitiveRoutes = require('./routes/cognitive');
const mentorRoutes = require('./routes/mentor');
const conceptMapRoutes = require('./routes/conceptmap');
const revisionRoutes = require('./routes/revision');
const revisionScheduler = require('./jobs/revisionScheduler');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5174' }));
app.use(express.json({ limit: '5mb' }));

// Core application endpoints.
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/cognitive', cognitiveRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/conceptmap', conceptMapRoutes);
app.use('/api/revision', revisionRoutes);

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cognisphere';

async function startServer() {
  try {
    // Reuse the same database and JWT secret for the learning routes.
    process.env.MONGODB_URI = process.env.MONGODB_URI || MONGO_URI;
    const [{ learningRouter }, { connectDatabase }] = await Promise.all([
      import('../learning-core/src/routes/learning.js'),
      import('../learning-core/src/config/db.js')
    ]);

    app.use('/api/learning', learningRouter);

    await mongoose.connect(MONGO_URI);
    await connectDatabase();
    revisionScheduler.startScheduler();
    app.listen(PORT, () => {
      console.log(`Cognisphere API running on port ${PORT}`);
      console.log('Cognisphere learning endpoints ready');
    });
  } catch (error) {
    console.error('API startup failed:', error);
    process.exit(1);
  }
}

startServer();
