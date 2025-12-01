# 📊 Real-Time Google Sheets Dashboard

Edit your Google Sheets → See updates automatically in the dashboard!

---

## 🎯 What This Does

- ✅ Edit data in **Google Sheets** (online)
- ✅ Auto-syncs every 10 seconds
- ✅ Dashboard updates automatically
- ✅ No manual downloads needed!

---

## 🚀 Quick Start

### **Step 1: Make Your Google Sheet Public** (One-time)

1. Open: https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit
2. Click **"Share"** button
3. Change to **"Anyone with the link"**
4. Set permission to **"Viewer"**
5. Click **"Done"**

### **Step 2: Start Dashboard**

```bash
cd /Users/apple/Dashboard
./start-google-sheets-auto.sh
```

### **Step 3: Open Dashboard**

Visit: **http://localhost:5173**

---

## 📝 How to Use

1. **Edit in Google Sheets** - Make any changes
2. **Save** (auto-saves or Ctrl+S)
3. **Wait ~10 seconds**
4. **Dashboard updates automatically!** ✨

---

## 🔄 How It Works

```
Google Sheets (online)
    ↓ (every 10 seconds)
Sync downloads latest version
    ↓
Updates local data.xlsx
    ↓ (backend detects change)
Dashboard updates via WebSocket
    ↓
You see changes in real-time!
```

---

## 📁 Project Structure

```
Dashboard/
├── README.md                           ← You are here
├── GOOGLE_SHEETS_REALTIME.md          ← Full documentation
├── DASHBOARD_GUIDE.md                  ← Dashboard features guide
│
├── start-google-sheets-auto.sh         ← Start everything
├── start-backend.sh                    ← Backend only
├── start-frontend.sh                   ← Frontend only
│
├── realtime-backend/                   ← Backend server
│   ├── server.js                       ← Express + WebSocket
│   ├── google-sheets-sync.js          ← Google Sheets downloader
│   ├── data.xlsx                       ← Synced data file
│   └── package.json
│
└── dashboard-frontend/                 ← React dashboard
    ├── src/
    │   ├── components/Dashboard.jsx    ← Main UI
    │   └── ...
    └── package.json
```

---

## 🛠️ Commands

### Start Everything
```bash
./START_DASHBOARD.sh
```

Or alternatively:
```bash
./start-google-sheets-auto.sh
```

### Start Manually (Advanced)
```bash
# Terminal 1 - Google Sheets Sync
cd realtime-backend
node google-sheets-sync.js

# Terminal 2 - Backend
cd realtime-backend
npm start

# Terminal 3 - Frontend
cd dashboard-frontend
npm run dev
```

### View Logs
```bash
tail -f google-sync.log    # Google Sheets sync
tail -f backend.log         # Backend
tail -f frontend.log        # Frontend
```

---

## 📊 Dashboard Features

- **4 KPI Cards** - Total, Automated, Rate, Sprints
- **Sprint Selector** - Filter by sprint version
- **3 Charts** - Line, Pie, Bar charts
- **Detailed Table** - Complete test breakdown
- **Live Status** - Real-time connection indicator

---

## 🔧 Configuration

### Your Google Sheet
**Sheet ID:** `1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k`

**Edit here:** https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit

### Sync Interval
Change in `realtime-backend/google-sheets-sync.js`:
```javascript
// Default: 10 seconds
setInterval(downloadGoogleSheet, 10000);

// Faster: 5 seconds
setInterval(downloadGoogleSheet, 5000);
```

---

## 🆘 Troubleshooting

### "Failed to download" error
→ Make sure Google Sheet is public (see Step 1)

### Dashboard not updating
```bash
# Check sync is running
ps aux | grep google-sheets-sync

# Check logs
tail -f google-sync.log
```

### Port already in use
```bash
# Kill existing servers
pkill -f "node.*server.js"
pkill -f "vite"

# Start again
./start-google-sheets-auto.sh
```

---

## 📚 Documentation

- **GOOGLE_SHEETS_REALTIME.md** - Complete Google Sheets setup guide
- **DASHBOARD_GUIDE.md** - Dashboard features and UI guide

---

## 🎉 You're All Set!

**Edit Google Sheets → Wait 10 seconds → See dashboard update!**

No downloads, no manual copying - completely automatic! 🚀

---

## 🔗 Links

- **Google Sheet:** https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit
- **Dashboard:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **WebSocket:** ws://localhost:3002

---

## 🔐 GitHub Repository Setup

This project is configured to push to: **https://github.com/RahiniSathish/Testing-Degreed.git**

### To Push to GitHub:

**Option 1: Using Personal Access Token (Recommended)**

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Give it a name (e.g., "Dashboard Project")
4. Select scope: **"repo"** (full control)
5. Click **"Generate token"**
6. Copy the token
7. Run these commands:
   ```bash
   git remote set-url origin https://YOUR_TOKEN@github.com/RahiniSathish/Testing-Degreed.git
   git push -u origin main
   ```

**Option 2: Using SSH Keys**

1. Generate SSH key:
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   # Press Enter to accept default location
   ```

2. Copy your public key:
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

3. Add to GitHub:
   - Go to: https://github.com/settings/keys
   - Click **"New SSH key"**
   - Paste your key and save

4. Push:
   ```bash
   git push -u origin main
   ```

### Current Status:
✅ Git repository initialized  
✅ All files committed  
✅ Remote configured  
⏳ Waiting for authentication to push

---

**Built with React, Node.js, WebSocket, and Google Sheets** ✨
