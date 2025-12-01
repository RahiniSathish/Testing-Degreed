#!/bin/bash

echo "🚀 Starting Frontend Dashboard..."
echo ""

cd dashboard-frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo ""
echo "🎨 Starting development server..."
echo ""

npm run dev

