// Application State
let currentUsage = 400;
let currentFilters = {
    contractType: 'all',
    greenEnergy: 'all',
    sortBy: 'price-asc'
};

// DOM Elements
const usageSlider = document.getElementById('usage-slider');
const usageValue = document.getElementById('usage-value');
const contractTypeSelect = document.getElementById('contract-type');
const greenEnergySelect = document.getElementById('green-energy');
const sortBySelect = document.getElementById('sort-by');
const providersTbody = document.getElementById('providers-tbody');
const providerCount = document.getElementById('provider-count');
const avgPrice = document.getElementById('avg-price');
const bestDeal = document.getElementById('best-deal');

// Calculate monthly cost for a provider
function calculateMonthlyCost(provider, usage) {
    const daysInMonth = 30.44; // Average days per month
    const standingChargeMonthly = provider.standingCharge * daysInMonth;
    const usageCharge = provider.unitRate * usage;
    return standingChargeMonthly + usageCharge;
}

// Filter providers based on current filters
function filterProviders() {
    return providers.filter(provider => {
        // Filter by contract type
        if (currentFilters.contractType !== 'all' &&
            provider.contractType !== currentFilters.contractType) {
            return false;
        }

        // Filter by green energy
        if (currentFilters.greenEnergy === 'true' && !provider.greenEnergy) {
            return false;
        }

        return true;
    });
}

// Sort providers
function sortProviders(filteredProviders) {
    const sorted = [...filteredProviders];

    switch (currentFilters.sortBy) {
        case 'price-asc':
            sorted.sort((a, b) => {
                const costA = calculateMonthlyCost(a, currentUsage);
                const costB = calculateMonthlyCost(b, currentUsage);
                return costA - costB;
            });
            break;
        case 'price-desc':
            sorted.sort((a, b) => {
                const costA = calculateMonthlyCost(a, currentUsage);
                const costB = calculateMonthlyCost(b, currentUsage);
                return costB - costA;
            });
            break;
        case 'name':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'rating':
            sorted.sort((a, b) => b.rating - a.rating);
            break;
    }

    return sorted;
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';

    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar) {
        stars += '☆';
    }

    return `<span class="stars">${stars}</span> <span>${rating.toFixed(1)}</span>`;
}

// Get badge class for contract type
function getContractBadgeClass(type) {
    switch (type) {
        case 'fixed':
            return 'badge-fixed';
        case 'variable':
            return 'badge-variable';
        case 'prepay':
            return 'badge-prepay';
        default:
            return '';
    }
}

// Format contract type text
function formatContractType(type) {
    switch (type) {
        case 'fixed':
            return 'Fixed Rate';
        case 'variable':
            return 'Variable Rate';
        case 'prepay':
            return 'Prepay';
        default:
            return type;
    }
}

// Render providers table
function renderProviders() {
    const filteredProviders = filterProviders();
    const sortedProviders = sortProviders(filteredProviders);

    // Clear table
    providersTbody.innerHTML = '';

    if (sortedProviders.length === 0) {
        providersTbody.innerHTML = `
            <tr>
                <td colspan="8" class="no-results">
                    No providers found matching your criteria. Try adjusting your filters.
                </td>
            </tr>
        `;
        updateStats([], 0, 0);
        return;
    }

    // Render each provider
    sortedProviders.forEach(provider => {
        const monthlyCost = calculateMonthlyCost(provider, currentUsage);
        const row = document.createElement('tr');

        row.innerHTML = `
            <td><span class="provider-name">${provider.name}</span></td>
            <td><span class="badge ${getContractBadgeClass(provider.contractType)}">${formatContractType(provider.contractType)}</span></td>
            <td>€${provider.unitRate.toFixed(4)}</td>
            <td>€${provider.standingCharge.toFixed(4)}</td>
            <td><span class="price-highlight">€${monthlyCost.toFixed(2)}</span></td>
            <td>${provider.greenEnergy ? '<span class="green-badge">✓ Green</span>' : '-'}</td>
            <td><div class="rating">${generateStarRating(provider.rating)}</div></td>
            <td><div class="features-list">${provider.features.join('<br>')}</div></td>
        `;

        providersTbody.appendChild(row);
    });

    // Calculate stats
    const costs = sortedProviders.map(p => calculateMonthlyCost(p, currentUsage));
    const avgCost = costs.reduce((a, b) => a + b, 0) / costs.length;
    const minCost = Math.min(...costs);

    updateStats(sortedProviders.length, avgCost, minCost);
}

// Update statistics
function updateStats(count, avg, best) {
    providerCount.textContent = count;
    avgPrice.textContent = avg > 0 ? `€${avg.toFixed(2)}` : '€0';
    bestDeal.textContent = best > 0 ? `€${best.toFixed(2)}` : '€0';
}

// Event Listeners
usageSlider.addEventListener('input', (e) => {
    currentUsage = parseInt(e.target.value);
    usageValue.textContent = currentUsage;
    renderProviders();
});

contractTypeSelect.addEventListener('change', (e) => {
    currentFilters.contractType = e.target.value;
    renderProviders();
});

greenEnergySelect.addEventListener('change', (e) => {
    currentFilters.greenEnergy = e.target.value;
    renderProviders();
});

sortBySelect.addEventListener('change', (e) => {
    currentFilters.sortBy = e.target.value;
    renderProviders();
});

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    renderProviders();
});
