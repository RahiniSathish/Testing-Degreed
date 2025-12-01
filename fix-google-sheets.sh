#!/bin/bash

echo "🔧 Google Sheets Sync Fix"
echo "=========================="
echo ""
echo "Your Google Sheet must be PUBLIC for auto-sync to work."
echo ""
echo "📋 Step-by-Step:"
echo ""
echo "1. Open your Google Sheet:"
echo "   https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/edit"
echo ""
echo "2. Click 'Share' button (top-right)"
echo ""
echo "3. Click 'Change to anyone with the link'"
echo ""
echo "4. Set permission to 'Viewer' (read-only)"
echo ""
echo "5. Click 'Done'"
echo ""
read -p "Press Enter after you've made it public..."

echo ""
echo "🔄 Testing download..."
cd /Users/apple/Dashboard/realtime-backend

# Try to download
curl -L "https://docs.google.com/spreadsheets/d/1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k/export?format=xlsx" -o data.xlsx 2>/dev/null

if [ -f "data.xlsx" ] && [ -s "data.xlsx" ]; then
    echo "✅ Download successful!"
    echo "✅ File updated: data.xlsx"
    ls -lh data.xlsx
    echo ""
    echo "🔄 Dashboard will update in a few seconds..."
else
    echo "❌ Download failed. Make sure sheet is public!"
fi

