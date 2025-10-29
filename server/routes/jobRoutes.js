const express = require('express');
const router = express.Router();
const ImportLog = require('../models/ImportLog');
const { importJobs } = require('../services/jobImporter');

// Get import logs
router.get('/logs', async (req, res) => {
  try {
    const logs = await ImportLog.find().sort({ timestamp: -1 }).limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Trigger manual import
router.post('/import', async (req, res) => {
  try {
    const result = await importJobs();
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;