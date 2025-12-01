#!/bin/bash

echo "🚀 Starting Backend Server..."
echo ""

cd realtime-backend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if data.xlsx exists
if [ ! -f "data.xlsx" ]; then
    echo "📊 Creating sample Excel file..."
    node create-sample-excel.js
fi

echo ""
echo "🔌 Starting server..."
echo "   REST API: http://localhost:3001"
echo "   WebSocket: ws://localhost:3002"
echo ""

npm start

