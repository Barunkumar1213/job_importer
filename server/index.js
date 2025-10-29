require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const jobRoutes = require('./routes/jobRoutes');
const { importJobs } = require('./services/jobImporter');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', jobRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Schedule job import (runs every hour)
cron.schedule('0 * * * *', async () => {
  console.log('Running scheduled job import...');
  await importJobs();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Initial import
  importJobs().catch(console.error);
});