import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'pricePerHour', direction: 'asc' });
  const [filters, setFilters] = useState({
    provider: 'all',
    gpu: 'all',
    search: ''
  });

  useEffect(() => {
    fetchGPUPrices();
  }, []);

  const fetchGPUPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/gpu-prices');
      setData(response.data);
    } catch (err) {
      setError('Failed to fetch GPU prices. Please try again later.');
      console.error('Error fetching GPU prices:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await axios.post('/api/crawl');
      await fetchGPUPrices();
    } catch (err) {
      setError('Failed to refresh prices. Please try again.');
      console.error('Error refreshing prices:', err);
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getFilteredAndSortedPrices = () => {
    if (!data || !data.prices) return [];

    let filtered = data.prices.filter(price => {
      const matchesProvider = filters.provider === 'all' || price.providerId === filters.provider;
      const matchesGPU = filters.gpu === 'all' || price.gpu === filters.gpu;
      const matchesSearch = filters.search === '' ||
        price.instanceName.toLowerCase().includes(filters.search.toLowerCase()) ||
        price.gpu.toLowerCase().includes(filters.search.toLowerCase()) ||
        price.provider.toLowerCase().includes(filters.search.toLowerCase());

      return matchesProvider && matchesGPU && matchesSearch;
    });

    // Sort
    filtered.sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return 0;
    });

    return filtered;
  };

  const getUniqueProviders = () => {
    if (!data || !data.prices) return [];
    return [...new Set(data.prices.map(p => ({ id: p.providerId, name: p.provider })))]
      .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
  };

  const getUniqueGPUs = () => {
    if (!data || !data.prices) return [];
    return [...new Set(data.prices.map(p => p.gpu))].sort();
  };

  if (loading && !data) {
    return <div className="loading">Loading GPU prices...</div>;
  }

  const filteredPrices = getFilteredAndSortedPrices();
  const cheapestPrice = filteredPrices.length > 0 ? filteredPrices[0].pricePerHour : null;

  return (
    <div className="container">
      <div className="header">
        <h1>GPU Price Finder</h1>
        <p>Find the cheapest GPU computing power across major cloud providers</p>
      </div>

      {error && <div className="error">{error}</div>}

      {data && (
        <>
          <div className="stats">
            <div className="stat-card">
              <h3>{data.totalOffers || 0}</h3>
              <p>GPU Offers</p>
            </div>
            <div className="stat-card">
              <h3>{data.providers || 0}</h3>
              <p>Providers</p>
            </div>
            <div className="stat-card">
              <h3>${cheapestPrice ? cheapestPrice.toFixed(2) : 'N/A'}/hr</h3>
              <p>Cheapest Option</p>
            </div>
            <div className="stat-card">
              <h3>{filteredPrices.length}</h3>
              <p>Filtered Results</p>
            </div>
          </div>

          <div className="filters">
            <div className="filter-group">
              <label>Provider:</label>
              <select
                value={filters.provider}
                onChange={(e) => setFilters({...filters, provider: e.target.value})}
              >
                <option value="all">All Providers</option>
                {getUniqueProviders().map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              <label>GPU Type:</label>
              <select
                value={filters.gpu}
                onChange={(e) => setFilters({...filters, gpu: e.target.value})}
              >
                <option value="all">All GPUs</option>
                {getUniqueGPUs().map(gpu => (
                  <option key={gpu} value={gpu}>{gpu}</option>
                ))}
              </select>

              <label>Search:</label>
              <input
                type="text"
                placeholder="Search instances..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />

              <button
                className="refresh-btn"
                onClick={handleRefresh}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh Prices'}
              </button>
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('provider')}>
                    Provider {sortConfig.key === 'provider' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('instanceName')}>
                    Instance {sortConfig.key === 'instanceName' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('gpu')}>
                    GPU {sortConfig.key === 'gpu' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('gpuCount')}>
                    GPU Count {sortConfig.key === 'gpuCount' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('pricePerHour')}>
                    Price/Hour {sortConfig.key === 'pricePerHour' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('pricePerGPUHour')}>
                    Price/GPU/Hour {sortConfig.key === 'pricePerGPUHour' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('region')}>
                    Region {sortConfig.key === 'region' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                  </th>
                  <th>Link</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrices.map((price, index) => (
                  <tr
                    key={index}
                    className={price.pricePerHour === cheapestPrice ? 'cheapest' : ''}
                  >
                    <td>
                      <span className="provider-badge">{price.provider}</span>
                    </td>
                    <td>{price.instanceName}</td>
                    <td><strong>{price.gpu}</strong></td>
                    <td>{price.gpuCount}x</td>
                    <td className="price">${price.pricePerHour.toFixed(2)}</td>
                    <td>${price.pricePerGPUHour}</td>
                    <td>{price.region}</td>
                    <td>
                      <a href={price.url} target="_blank" rel="noopener noreferrer">
                        Visit
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPrices.length === 0 && (
              <div style={{textAlign: 'center', padding: '30px', color: '#666'}}>
                No GPU offers found matching your filters.
              </div>
            )}
          </div>

          {data.lastUpdated && (
            <div className="last-updated">
              Last updated: {new Date(data.lastUpdated).toLocaleString()}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
