const Job = require('../models/Job');
const ImportLog = require('../models/ImportLog');
const { fetchJobs } = require('./jobFetcher');

async function importJobs() {
  const logEntry = new ImportLog({
    timestamp: new Date(),
    status: 'in_progress',
    totalFetched: 0,
    totalImported: 0,
    newJobs: 0,
    updatedJobs: 0,
    failedJobs: 0,
    errors: []
  });

  try {
    // Fetch jobs from all feeds
    const { jobs, errors } = await fetchJobs();
    logEntry.totalFetched = jobs.length;
    logEntry.errors = errors;

    // Process each job
    for (const jobData of jobs) {
      try {
        const existingJob = await Job.findOne({ 
          $or: [
            { guid: jobData.guid },
            { link: jobData.link }
          ]
        });

        if (existingJob) {
          // Update existing job
          const updateResult = await Job.updateOne(
            { _id: existingJob._id },
            { 
              $set: { 
                ...jobData,
                updatedAt: new Date()
              } 
            }
          );
          if (updateResult.modifiedCount > 0) {
            logEntry.updatedJobs += 1;
          }
        } else {
          // Create new job
          await Job.create({
            ...jobData,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          logEntry.newJobs += 1;
        }
        logEntry.totalImported += 1;
      } catch (jobError) {
        console.error('Error processing job:', jobError);
        logEntry.failedJobs += 1;
        logEntry.errors.push({
          jobTitle: jobData.title,
          error: jobError.message
        });
      }
    }

    logEntry.status = 'completed';
    console.log(`Import completed: ${logEntry.newJobs} new, ${logEntry.updatedJobs} updated, ${logEntry.failedJobs} failed`);

  } catch (error) {
    console.error('Import failed:', error);
    logEntry.status = 'failed';
    logEntry.errors.push({
      error: error.message,
      timestamp: new Date()
    });
  } finally {
    await logEntry.save();
  }

  return {
    success: logEntry.status === 'completed',
    log: logEntry
  };
}

module.exports = { importJobs };