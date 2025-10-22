# Ireland Electric Provider Comparison

A comprehensive web application to compare electricity providers in Ireland. Find the best deal for your home by comparing rates, contract types, green energy options, and customer ratings.

## Features

- **Interactive Comparison**: Compare 15+ Irish electricity providers side-by-side
- **Usage Calculator**: Adjust your monthly usage to see personalized cost estimates
- **Smart Filtering**: Filter by contract type (Fixed, Variable, Prepay) and green energy options
- **Flexible Sorting**: Sort by price, provider name, or customer rating
- **Real-time Stats**: See average costs and best deals at a glance
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Green Energy Focus**: Easily identify providers offering 100% renewable energy

## Included Providers

- Electric Ireland
- SSE Airtricity
- Bord Gáis Energy
- Energia
- Flogas
- PrePayPower
- Pinergy
- Yuno Energy
- Community Power
- Iberdrola
- Bright Energy
- Panda Power
- Ecopower
- Go Power
- Octopus Energy

## How to Use

### Local Usage

1. Simply open `index.html` in your web browser
2. No build process or dependencies required
3. Works completely offline

### Adjusting Usage

- Use the slider to set your typical monthly electricity usage (in kWh)
- Average Irish household: 400-500 kWh per month
- Costs are calculated in real-time based on your usage

### Filtering Options

- **Contract Type**: Choose between Fixed Rate, Variable Rate, Prepay, or view all
- **Green Energy**: Filter to show only providers offering renewable energy
- **Sort By**: Sort results by price (low to high, high to low), provider name, or customer rating

## How Costs Are Calculated

Monthly cost = (Standing Charge × 30.44 days) + (Unit Rate × Monthly Usage)

- **Standing Charge**: Daily fixed fee charged by the provider
- **Unit Rate**: Cost per kilowatt-hour (kWh) of electricity used
- **30.44**: Average number of days per month

## File Structure

```
├── index.html      # Main HTML page
├── styles.css      # Styling and layout
├── app.js          # Interactive features and calculations
├── data.js         # Irish electricity provider data
└── README.md       # Documentation
```

## Technology Stack

- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with gradients, flexbox, and grid
- **Vanilla JavaScript**: No frameworks or libraries required
- **Responsive Design**: Mobile-first approach

## Features Breakdown

### Provider Information
Each provider listing includes:
- Provider name and branding
- Contract type (Fixed/Variable/Prepay)
- Unit rate (€/kWh)
- Standing charge (€/day)
- Estimated monthly cost based on your usage
- Green energy certification
- Customer rating (out of 5 stars)
- Key features and benefits

### Statistics Dashboard
- Total number of providers matching your filters
- Average monthly cost across all filtered providers
- Best deal available (lowest monthly cost)

### User Experience
- Clean, modern interface with purple gradient theme
- Intuitive controls and instant updates
- Hover effects on table rows
- Color-coded badges for contract types
- Star ratings for customer satisfaction
- Detailed feature lists for each provider

## Customization

### Adding New Providers

Edit `data.js` and add a new provider object:

```javascript
{
    name: "Provider Name",
    contractType: "fixed", // or "variable" or "prepay"
    unitRate: 0.3489,      // €/kWh
    standingCharge: 0.5847, // €/day
    greenEnergy: true,      // or false
    rating: 4.5,           // out of 5
    features: [
        "Feature 1",
        "Feature 2",
        "Feature 3"
    ]
}
```

### Updating Pricing

Provider rates change regularly. Update the `unitRate` and `standingCharge` values in `data.js` to reflect current pricing.

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## License

Licensed under the Apache License 2.0. See LICENSE file for details.

## Disclaimer

Prices shown are estimates based on publicly available information and may not reflect current rates. Always verify pricing directly with providers before making a decision. This tool is for comparison purposes only and does not constitute financial advice.

## Last Updated

October 2025

---

**Note**: This is a static comparison tool. For the most up-to-date pricing, please visit provider websites directly or contact them for a personalized quote.
