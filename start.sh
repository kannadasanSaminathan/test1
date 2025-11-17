#!/bin/bash

# GPU Price Finder - Startup Script

echo "🚀 GPU Price Finder - Starting up..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

# Check if client/node_modules exists
if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd client && npm install && cd ..
fi

# Run initial crawl
echo "🔍 Running initial GPU price crawl..."
npm run crawler

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  - Development: npm run dev (backend) + cd client && npm start (frontend)"
echo "  - Production: npm start"
echo ""
