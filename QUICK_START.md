# Quick Start Guide - Real-Time Dashboard

## ✅ Fixed Issues
- **Atomic file writes**: Sync now uses temporary files to prevent corruption
- **Race condition**: Server no longer reads partial files
- **Stable data**: Consistently shows 5 sprints (no more 0 sprint errors)

## 🚀 Start Everything (Currently Running)

Services are already running in the background:
- ✅ Google Sheets Sync (every 10 seconds)
- ✅ Backend Server (ports 3001 & 3002)
- ✅ API: http://localhost:3001
- ✅ WebSocket: ws://localhost:3002

## 📊 Access Your Dashboard

**Frontend Dashboard:** http://localhost:5173

If not running, start it:
```bash
cd /Users/apple/Dashboard/dashboard-frontend
npm run dev
```

## 🔄 Test Automatic Updates

1. **Open Dashboard**: http://localhost:5173
2. **Check Status**: Should show "🟢 Live" (top right)
3. **Edit Google Sheet**: https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit
4. **Wait 10 seconds**: Sync downloads new data
5. **Watch Dashboard**: "Last update: HH:MM:SS" changes automatically

## 📈 Current Data
- **Sprints**: 5
- **Total Test Cases**: 760
- **Automation Rate**: 75.3%

## 🛑 Stop Services

```bash
# Kill sync process
pkill -f google-sheets-sync.js

# Kill backend server
pkill -f "node server.js"

# Frontend (Ctrl+C in terminal)
```

## 🔄 Restart Services

```bash
# Terminal 1 - Google Sheets Sync
cd /Users/apple/Dashboard/realtime-backend
node google-sheets-sync.js

# Terminal 2 - Backend Server
cd /Users/apple/Dashboard/realtime-backend
node server.js

# Terminal 3 - Frontend
cd /Users/apple/Dashboard/dashboard-frontend
npm run dev
```

## ✨ What Changed

### google-sheets-sync.js
- Now uses `data.xlsx.tmp` for downloads
- Atomically renames to `data.xlsx` when complete
- Server only sees complete, valid files
- No more "Unsupported ZIP Compression" errors

### Result
- No more alternating between 0 and 5 sprints
- Dashboard gets consistent, valid data
- WebSocket broadcasts only complete data
- Real-time updates work perfectly!
