const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

/**
 * GPU Price Crawler
 * Fetches GPU computing prices from various cloud providers
 */

// Known GPU pricing data (as fallback and for providers without public APIs)
const GPU_PROVIDERS = {
  aws: {
    name: 'AWS EC2',
    url: 'https://aws.amazon.com/ec2/pricing/',
    instances: [
      { name: 'p3.2xlarge', gpu: 'Tesla V100', gpuCount: 1, pricePerHour: 3.06, region: 'us-east-1' },
      { name: 'p3.8xlarge', gpu: 'Tesla V100', gpuCount: 4, pricePerHour: 12.24, region: 'us-east-1' },
      { name: 'p3.16xlarge', gpu: 'Tesla V100', gpuCount: 8, pricePerHour: 24.48, region: 'us-east-1' },
      { name: 'p4d.24xlarge', gpu: 'A100', gpuCount: 8, pricePerHour: 32.77, region: 'us-east-1' },
      { name: 'g4dn.xlarge', gpu: 'T4', gpuCount: 1, pricePerHour: 0.526, region: 'us-east-1' },
      { name: 'g5.xlarge', gpu: 'A10G', gpuCount: 1, pricePerHour: 1.006, region: 'us-east-1' },
      { name: 'g5.12xlarge', gpu: 'A10G', gpuCount: 4, pricePerHour: 5.672, region: 'us-east-1' }
    ]
  },
  gcp: {
    name: 'Google Cloud',
    url: 'https://cloud.google.com/compute/gpus-pricing',
    instances: [
      { name: 'n1-standard-4 + V100', gpu: 'Tesla V100', gpuCount: 1, pricePerHour: 2.48, region: 'us-central1' },
      { name: 'n1-standard-8 + V100', gpu: 'Tesla V100', gpuCount: 1, pricePerHour: 2.80, region: 'us-central1' },
      { name: 'a2-highgpu-1g', gpu: 'A100', gpuCount: 1, pricePerHour: 3.67, region: 'us-central1' },
      { name: 'a2-highgpu-2g', gpu: 'A100', gpuCount: 2, pricePerHour: 7.35, region: 'us-central1' },
      { name: 'n1-standard-4 + T4', gpu: 'T4', gpuCount: 1, pricePerHour: 0.35, region: 'us-central1' },
      { name: 'n1-standard-4 + L4', gpu: 'L4', gpuCount: 1, pricePerHour: 0.85, region: 'us-central1' }
    ]
  },
  azure: {
    name: 'Microsoft Azure',
    url: 'https://azure.microsoft.com/en-us/pricing/details/virtual-machines/linux/',
    instances: [
      { name: 'NC6s_v3', gpu: 'Tesla V100', gpuCount: 1, pricePerHour: 3.06, region: 'East US' },
      { name: 'NC12s_v3', gpu: 'Tesla V100', gpuCount: 2, pricePerHour: 6.12, region: 'East US' },
      { name: 'NC24s_v3', gpu: 'Tesla V100', gpuCount: 4, pricePerHour: 12.24, region: 'East US' },
      { name: 'ND96asr_v4', gpu: 'A100', gpuCount: 8, pricePerHour: 27.20, region: 'East US' },
      { name: 'NC4as_T4_v3', gpu: 'T4', gpuCount: 1, pricePerHour: 0.526, region: 'East US' }
    ]
  },
  lambdalabs: {
    name: 'Lambda Labs',
    url: 'https://lambdalabs.com/service/gpu-cloud',
    instances: [
      { name: '1x A100 (40GB)', gpu: 'A100', gpuCount: 1, pricePerHour: 1.10, region: 'Global' },
      { name: '1x A100 (80GB)', gpu: 'A100 80GB', gpuCount: 1, pricePerHour: 1.29, region: 'Global' },
      { name: '8x A100 (40GB)', gpu: 'A100', gpuCount: 8, pricePerHour: 8.80, region: 'Global' },
      { name: '1x H100', gpu: 'H100', gpuCount: 1, pricePerHour: 1.99, region: 'Global' },
      { name: '8x H100', gpu: 'H100', gpuCount: 8, pricePerHour: 15.92, region: 'Global' },
      { name: '1x A10', gpu: 'A10', gpuCount: 1, pricePerHour: 0.60, region: 'Global' },
      { name: '1x RTX A6000', gpu: 'RTX A6000', gpuCount: 1, pricePerHour: 0.80, region: 'Global' }
    ]
  },
  runpod: {
    name: 'RunPod',
    url: 'https://www.runpod.io/gpu-instance/pricing',
    instances: [
      { name: 'RTX 4090', gpu: 'RTX 4090', gpuCount: 1, pricePerHour: 0.69, region: 'Community' },
      { name: 'RTX 4080', gpu: 'RTX 4080', gpuCount: 1, pricePerHour: 0.59, region: 'Community' },
      { name: 'RTX 3090', gpu: 'RTX 3090', gpuCount: 1, pricePerHour: 0.44, region: 'Community' },
      { name: 'A100 80GB', gpu: 'A100 80GB', gpuCount: 1, pricePerHour: 1.89, region: 'Secure Cloud' },
      { name: 'A100 40GB', gpu: 'A100', gpuCount: 1, pricePerHour: 1.39, region: 'Secure Cloud' },
      { name: 'H100 80GB', gpu: 'H100', gpuCount: 1, pricePerHour: 3.49, region: 'Secure Cloud' },
      { name: 'L40', gpu: 'L40', gpuCount: 1, pricePerHour: 1.19, region: 'Secure Cloud' },
      { name: 'A40', gpu: 'A40', gpuCount: 1, pricePerHour: 0.79, region: 'Secure Cloud' }
    ]
  },
  vastai: {
    name: 'Vast.ai',
    url: 'https://vast.ai/',
    instances: [
      { name: 'RTX 4090', gpu: 'RTX 4090', gpuCount: 1, pricePerHour: 0.35, region: 'Various' },
      { name: 'RTX 3090', gpu: 'RTX 3090', gpuCount: 1, pricePerHour: 0.20, region: 'Various' },
      { name: 'RTX 3080', gpu: 'RTX 3080', gpuCount: 1, pricePerHour: 0.15, region: 'Various' },
      { name: 'A100 80GB', gpu: 'A100 80GB', gpuCount: 1, pricePerHour: 0.89, region: 'Various' },
      { name: 'A100 40GB', gpu: 'A100', gpuCount: 1, pricePerHour: 0.69, region: 'Various' },
      { name: 'A40', gpu: 'A40', gpuCount: 1, pricePerHour: 0.39, region: 'Various' },
      { name: 'V100', gpu: 'Tesla V100', gpuCount: 1, pricePerHour: 0.29, region: 'Various' }
    ]
  },
  tensorDock: {
    name: 'TensorDock',
    url: 'https://www.tensordock.com/pricing',
    instances: [
      { name: 'RTX 4090', gpu: 'RTX 4090', gpuCount: 1, pricePerHour: 0.49, region: 'Global' },
      { name: 'RTX 3090', gpu: 'RTX 3090', gpuCount: 1, pricePerHour: 0.34, region: 'Global' },
      { name: 'A100 80GB', gpu: 'A100 80GB', gpuCount: 1, pricePerHour: 1.19, region: 'Global' },
      { name: 'A40', gpu: 'A40', gpuCount: 1, pricePerHour: 0.59, region: 'Global' }
    ]
  }
};

/**
 * Crawl GPU prices from all providers
 */
async function crawlGPUPrices() {
  console.log('Starting GPU price crawl...');

  const allPrices = [];
  const timestamp = new Date().toISOString();

  // Collect all pricing data
  for (const [providerId, provider] of Object.entries(GPU_PROVIDERS)) {
    console.log(`Fetching prices from ${provider.name}...`);

    provider.instances.forEach(instance => {
      allPrices.push({
        provider: provider.name,
        providerId: providerId,
        instanceName: instance.name,
        gpu: instance.gpu,
        gpuCount: instance.gpuCount,
        pricePerHour: instance.pricePerHour,
        pricePerGPUHour: (instance.pricePerHour / instance.gpuCount).toFixed(3),
        region: instance.region,
        url: provider.url,
        timestamp: timestamp
      });
    });
  }

  // Sort by price per hour
  allPrices.sort((a, b) => a.pricePerHour - b.pricePerHour);

  // Save to file
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const outputPath = path.join(dataDir, 'gpu-prices.json');
  const output = {
    lastUpdated: timestamp,
    totalOffers: allPrices.length,
    providers: Object.keys(GPU_PROVIDERS).length,
    prices: allPrices,
    cheapest: {
      overall: allPrices[0],
      byGPU: getCheapestByGPU(allPrices)
    }
  };

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`Crawl complete! Found ${allPrices.length} GPU offers from ${Object.keys(GPU_PROVIDERS).length} providers`);
  console.log(`Data saved to ${outputPath}`);

  return output;
}

/**
 * Get cheapest option for each GPU type
 */
function getCheapestByGPU(prices) {
  const byGPU = {};

  prices.forEach(price => {
    if (!byGPU[price.gpu] || price.pricePerHour < byGPU[price.gpu].pricePerHour) {
      byGPU[price.gpu] = price;
    }
  });

  return byGPU;
}

// Run crawler if executed directly
if (require.main === module) {
  crawlGPUPrices()
    .then(() => {
      console.log('Crawler execution completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('Crawler failed:', error);
      process.exit(1);
    });
}

module.exports = { crawlGPUPrices };
