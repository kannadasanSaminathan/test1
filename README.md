# GPU Price Finder

A web application that crawls the internet to find the cheapest GPU computing power across major cloud providers.

## Features

- **Multi-Provider Search**: Compares prices from AWS, Google Cloud, Azure, Lambda Labs, RunPod, Vast.ai, and TensorDock
- **Real-Time Pricing**: Automatically updates prices every 6 hours
- **Advanced Filtering**: Filter by provider, GPU type, and search terms
- **Smart Sorting**: Sort by any column (price, GPU type, provider, etc.)
- **Responsive Design**: Works on desktop and mobile devices
- **Price Comparison**: Highlights the cheapest options

## Supported Providers

- **AWS EC2** - P3, P4, G4, G5 instances
- **Google Cloud** - N1, A2 instances with V100, A100, T4, L4 GPUs
- **Microsoft Azure** - NC, ND series
- **Lambda Labs** - A100, H100, A10, RTX A6000
- **RunPod** - RTX 4090, 4080, 3090, A100, H100, L40, A40
- **Vast.ai** - Peer-to-peer GPU marketplace
- **TensorDock** - RTX 4090, 3090, A100, A40

## Installation

### Prerequisites

- Node.js 14+ and npm

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd gpu-price-crawler
```

2. Install backend dependencies:
```bash
npm install
```

3. Install frontend dependencies:
```bash
cd client
npm install
cd ..
```

## Usage

### Development Mode

1. Start the backend server:
```bash
npm run dev
```

2. In a separate terminal, start the React frontend:
```bash
cd client
npm start
```

3. Open your browser to `http://localhost:3000`

### Production Mode

1. Build the React frontend:
```bash
cd client
npm run build
cd ..
```

2. Start the production server:
```bash
NODE_ENV=production npm start
```

3. Open your browser to `http://localhost:3001`

## Manual Crawl

To manually trigger a price crawl:

```bash
npm run crawler
```

Or use the API:

```bash
curl -X POST http://localhost:3001/api/crawl
```

## API Endpoints

- `GET /api/gpu-prices` - Get all GPU prices
- `POST /api/crawl` - Trigger a manual price crawl
- `GET /api/health` - Health check

## Project Structure

```
gpu-price-crawler/
├── server.js              # Express server
├── src/
│   └── crawler.js        # GPU price crawler
├── data/
│   └── gpu-prices.json   # Cached pricing data
├── client/               # React frontend
│   ├── public/
│   └── src/
│       ├── App.js       # Main React component
│       ├── index.js
│       └── index.css
└── package.json
```

## Configuration

The crawler runs automatically every 6 hours. To change this, edit the cron schedule in `server.js`:

```javascript
// Current: every 6 hours
cron.schedule('0 */6 * * *', async () => { ... });

// Examples:
// Every hour: '0 * * * *'
// Every day at midnight: '0 0 * * *'
// Every 12 hours: '0 */12 * * *'
```

## Adding New Providers

To add a new GPU provider, edit `src/crawler.js` and add to the `GPU_PROVIDERS` object:

```javascript
newProvider: {
  name: 'Provider Name',
  url: 'https://provider.com/pricing',
  instances: [
    {
      name: 'instance-name',
      gpu: 'GPU Model',
      gpuCount: 1,
      pricePerHour: 1.00,
      region: 'Region'
    }
  ]
}
```

## Technologies Used

- **Backend**: Node.js, Express, Axios, Cheerio, node-cron
- **Frontend**: React, Axios
- **Data Storage**: JSON file-based storage

## Future Enhancements

- [ ] Real-time web scraping for dynamic pricing
- [ ] Historical price tracking and charts
- [ ] Email alerts for price drops
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User accounts and favorites
- [ ] API rate limiting and caching
- [ ] Docker containerization
- [ ] More GPU providers (CoreWeave, Jarvis Labs, etc.)

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Disclaimer

Prices are approximate and may not reflect real-time availability. Always check the provider's website for current pricing and availability. This tool is for informational purposes only.
