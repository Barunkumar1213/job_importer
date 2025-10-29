const mongoose = require('mongoose');

const errorSchema = new mongoose.Schema({
  feed: String,
  jobTitle: String,
  error: String,
  timestamp: { type: Date, default: Date.now }
});

const importLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['in_progress', 'completed', 'failed'],
    required: true 
  },
  totalFetched: { type: Number, default: 0 },
  totalImported: { type: Number, default: 0 },
  newJobs: { type: Number, default: 0 },
  updatedJobs: { type: Number, default: 0 },
  failedJobs: { type: Number, default: 0 },
  errors: [errorSchema]
});

module.exports = mongoose.model('ImportLog', importLogSchema);