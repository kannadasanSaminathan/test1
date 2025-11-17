const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const cron = require('node-cron');
const { crawlGPUPrices } = require('./src/crawler');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/gpu-prices', (req, res) => {
  try {
    const dataPath = path.join(__dirname, 'data', 'gpu-prices.json');

    if (!fs.existsSync(dataPath)) {
      return res.json({
        prices: [],
        lastUpdated: null,
        message: 'No data available yet. Run the crawler first.'
      });
    }

    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    res.json(data);
  } catch (error) {
    console.error('Error reading GPU prices:', error);
    res.status(500).json({ error: 'Failed to fetch GPU prices' });
  }
});

app.post('/api/crawl', async (req, res) => {
  try {
    console.log('Manual crawl triggered...');
    await crawlGPUPrices();
    res.json({ success: true, message: 'Crawl completed successfully' });
  } catch (error) {
    console.error('Crawl error:', error);
    res.status(500).json({ error: 'Failed to crawl GPU prices' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

// Schedule crawler to run every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('Running scheduled GPU price crawl...');
  try {
    await crawlGPUPrices();
    console.log('Scheduled crawl completed');
  } catch (error) {
    console.error('Scheduled crawl failed:', error);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api/gpu-prices`);
  console.log('Crawler scheduled to run every 6 hours');
});
