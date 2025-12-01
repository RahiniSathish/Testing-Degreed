#!/bin/bash

echo "🚀 Starting Real-time Dashboard System"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -d "realtime-backend" ] || [ ! -d "dashboard-frontend" ]; then
    echo "❌ Error: Please run this script from /Users/apple/Dashboard/"
    exit 1
fi

echo -e "${BLUE}📊 Step 1: Starting Google Sheets Sync...${NC}"
cd realtime-backend
node google-sheets-sync.js &
SYNC_PID=$!
echo "✅ Google Sheets Sync running (PID: $SYNC_PID)"
echo ""

sleep 2

echo -e "${BLUE}🔌 Step 2: Starting Backend Server...${NC}"
node server.js &
SERVER_PID=$!
echo "✅ Backend Server running (PID: $SERVER_PID)"
echo ""

sleep 2

echo -e "${BLUE}🎨 Step 3: Starting Frontend Dashboard...${NC}"
cd ../dashboard-frontend
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend Dashboard running (PID: $FRONTEND_PID)"
echo ""

echo "======================================"
echo -e "${GREEN}✅ All services started successfully!${NC}"
echo ""
echo "📊 Backend API: http://localhost:3001"
echo "🔌 WebSocket: ws://localhost:3002"
echo "🎨 Dashboard: http://localhost:5173"
echo ""
echo "🔄 Dashboard will auto-update every 10 seconds when Google Sheet changes"
echo ""
echo "Press Ctrl+C to stop all services"
echo "======================================"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $SYNC_PID 2>/dev/null
    kill $SERVER_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for all background processes
wait
