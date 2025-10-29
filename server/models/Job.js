const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  guid: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  link: { type: String, required: true },
  pubDate: { type: Date, required: true },
  company: String,
  location: String,
  salary: String,
  category: String,
  source: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);