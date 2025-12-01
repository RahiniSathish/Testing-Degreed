# Maestro Test Automation Dashboard

A real-time dashboard that automatically updates when your Excel test data changes. Built with React, Vite, Tailwind CSS, Shadcn UI, and Recharts.

## Features

✅ **Real-time Updates**: Dashboard updates instantly when Excel file changes (no refresh needed)  
✅ **Beautiful UI**: Modern design with cards, charts, and gradients using Shadcn UI  
✅ **Interactive Charts**: Bar charts, line charts, and pie charts using Recharts  
✅ **Sprint Filtering**: Dropdown to filter by specific sprint versions  
✅ **KPI Cards**: Quick overview of key metrics  
✅ **Detailed Tables**: Complete breakdown of test automation status  
✅ **WebSocket Connection**: Live connection status indicator  

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The dashboard will be available at `http://localhost:5173`

### 3. Make sure the backend is running

The backend must be running on `http://localhost:3001` (REST API) and `ws://localhost:3002` (WebSocket).

See `../realtime-backend/README.md` for backend setup instructions.

## Building for Production

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn UI** - Beautiful component library
- **Recharts** - Charting library
- **Lucide React** - Icon library
- **WebSocket** - Real-time communication

## Dashboard Components

### KPI Cards
- Total Test Cases
- Automated Tests
- Automation Rate
- Active Sprints

### Charts
- **Automation Trend**: Line chart showing automation progress across sprints
- **Test Coverage Distribution**: Pie chart of automated vs manual tests
- **Category Breakdown**: Bar chart comparing manual vs automated by category

### Filters
- Sprint selector dropdown to view specific sprint data

### Tables
- Detailed breakdown with test categories, counts, and status badges

## Color Scheme

The dashboard uses a modern gradient color scheme:
- Primary: Blue to Indigo gradient
- Success: Green tones
- Warning: Orange/Yellow tones
- Info: Purple tones
- Background: Light gradient from slate to blue to indigo

