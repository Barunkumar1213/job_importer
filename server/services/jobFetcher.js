const axios = require('axios');
const xml2js = require('xml2js');
const parseString = xml2js.parseString;

const JOB_FEEDS = [
  'https://jobicy.com/?feed=job_feed',
  'https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time',
  'https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france',
  'https://jobicy.com/?feed=job_feed&job_categories=design-multimedia',
  'https://jobicy.com/?feed=job_feed&job_categories=data-science',
  'https://jobicy.com/?feed=job_feed&job_categories=copywriting',
  'https://jobicy.com/?feed=job_feed&job_categories=business',
  'https://jobicy.com/?feed=job_feed&job_categories=management',
  'https://www.higheredjobs.com/rss/articleFeed.cfm'
];

async function fetchJobs() {
  const allJobs = [];
  const errors = [];
  
  for (const [index, feed] of JOB_FEEDS.entries()) {
    try {
      console.log(`Fetching jobs from feed ${index + 1}/${JOB_FEEDS.length}: ${feed}`);
      const response = await axios.get(feed, {
        timeout: 15000, // 15 seconds timeout
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      // Handle XML response
      if (feed.includes('jobicy.com')) {
        const result = await new Promise((resolve, reject) => {
          parseString(response.data, (err, result) => {
            if (err) {
              console.error(`Error parsing XML from ${feed}:`, err.message);
              reject(err);
            } else {
              resolve(result);
            }
          });
        });

        if (result && result.rss && result.rss.channel && result.rss.channel[0].item) {
          const jobs = result.rss.channel[0].item.map(item => ({
            guid: item.guid?.[0]?._ || item.guid?.[0] || item.link?.[0] || `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title: item.title?.[0] || 'No title',
            description: item.description?.[0] || '',
            link: item.link?.[0] || '',
            pubDate: item.pubDate?.[0] ? new Date(item.pubDate[0]) : new Date(),
            company: item.company?.[0] || '',
            location: item.location?.[0] || 'Remote',
            source: 'Jobicy',
            sourceUrl: feed,
            category: extractCategoryFromUrl(feed),
            jobType: extractJobTypeFromUrl(feed)
          }));
          allJobs.push(...jobs);
        }
      } 
      // Handle other feed formats if needed
      else if (feed.includes('higheredjobs.com')) {
        // Add specific parsing for higheredjobs.com if needed
        console.log('Skipping higheredjobs.com feed - implement specific parsing if needed');
      }

    } catch (error) {
      const errorMsg = `Error fetching from ${feed}: ${error.message}`;
      console.error(errorMsg);
      errors.push({
        feed,
        error: error.message,
        timestamp: new Date()
      });
    }
  }

  console.log(`Fetched ${allJobs.length} jobs with ${errors.length} errors`);
  return {
    jobs: allJobs,
    errors
  };
}

function extractCategoryFromUrl(url) {
  const categoryMatch = url.match(/job_categories=([^&]+)/);
  return categoryMatch ? decodeURIComponent(categoryMatch[1]).replace(/-/g, ' ') : 'general';
}

function extractJobTypeFromUrl(url) {
  const typeMatch = url.match(/job_types=([^&]+)/);
  return typeMatch ? decodeURIComponent(typeMatch[1]).replace(/-/g, ' ') : 'full-time';
}

module.exports = { fetchJobs };