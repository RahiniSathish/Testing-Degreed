#!/bin/bash

echo "🔗 Starting Dashboard with Google Sheets Auto-Sync"
echo "===================================================="
echo ""

cd /Users/apple/Dashboard/realtime-backend

echo "📋 Your Google Sheet:"
echo "   https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit"
echo ""
echo "⚠️  IMPORTANT: Make sure your Google Sheet is public!"
echo "   1. Click 'Share' button"
echo "   2. Set to 'Anyone with the link'"
echo "   3. Permission: 'Viewer'"
echo ""
read -p "Is your sheet public? (y/n): " -n 1 -r
echo

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Please make your sheet public first, then run this script again."
    exit 1
fi

echo ""
echo "🚀 Starting services..."
echo ""

# Kill any existing processes
pkill -f "google-sheets-sync.js" 2>/dev/null
pkill -f "node.*server.js" 2>/dev/null
pkill -f "vite" 2>/dev/null
sleep 2

# Start Google Sheets sync
echo "📥 Starting Google Sheets sync (downloads every 10 seconds)..."
node google-sheets-sync.js > ../google-sync.log 2>&1 &
SYNC_PID=$!
echo "✅ Sync started (PID: $SYNC_PID)"
sleep 3

# Start backend
echo "🔌 Starting backend..."
npm start > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"
sleep 2

# Start frontend
echo "🎨 Starting frontend..."
cd ../dashboard-frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"
sleep 2

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Everything is running!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Google Sheet:"
echo "   https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit"
echo ""
echo "🌐 Dashboard:"
echo "   http://localhost:5173"
echo ""
echo "🔄 How it works:"
echo "   1. Edit in Google Sheets"
echo "   2. Press Save (or auto-saves)"
echo "   3. Sync downloads every 10 seconds"
echo "   4. Dashboard updates automatically!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Logs:"
echo "   Google Sync: tail -f ../google-sync.log"
echo "   Backend: tail -f ../backend.log"
echo "   Frontend: tail -f ../frontend.log"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Trap to cleanup on exit
trap "echo ''; echo '🛑 Stopping all servers...'; kill $SYNC_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" EXIT INT TERM

# Show live sync logs
echo "📥 Live sync logs (updates every 10 seconds):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
tail -f ../google-sync.log

