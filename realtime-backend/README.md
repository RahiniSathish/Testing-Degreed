# Real-Time Excel Backend

This backend watches an Excel file for changes and broadcasts updates to connected clients via WebSocket.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Place your Excel file as `data.xlsx` in this directory

3. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

## Endpoints

- **REST API**: `http://localhost:3001/data`
- **WebSocket**: `ws://localhost:3002`
- **Health Check**: `http://localhost:3001/health`

## How it works

1. Watches `data.xlsx` for any changes
2. When changed, reads and processes the Excel data
3. Broadcasts the updated data to all connected WebSocket clients
4. Dashboard updates automatically in real-time

