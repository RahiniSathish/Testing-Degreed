const express = require("express");
const cors = require("cors");
const XLSX = require("xlsx");
const chokidar = require("chokidar");
const WebSocket = require("ws");
const path = require("path");

const app = express();
app.use(cors());

let excelData = {
  rawData: [],
  sprints: [],
  summary: {
    totalManualTCs: 0,
    totalAutomatedTCs: 0,
    automationPercentage: 0
  }
};

// Load Excel into JSON with processing
function loadExcel() {
  try {
    const filePath = path.join(__dirname, "data.xlsx");
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
    // Process the data
    const processedData = processExcelData(rawData);
    excelData = processedData;
    
    console.log("✅ Excel loaded successfully");
    console.log(`📊 Found ${excelData.sprints.length} sprints`);
    
    return excelData;
  } catch (error) {
    console.error("❌ Error loading Excel:", error.message);
    return excelData;
  }
}

// Process Excel data into structured format (NEW COLUMN-BASED FORMAT)
function processExcelData(rawData) {
  if (!rawData || rawData.length < 2) {
    return {
      rawData: [],
      sprints: [],
      summary: { totalManualTCs: 0, totalAutomatedTCs: 0, automationPercentage: 0 }
    };
  }

  // Row 1 (index 0) has the headers
  const headers = rawData[0];
  const sprints = [];

  // Find sprint columns (starts from column G (index 6) onwards)
  const sprintColumns = [];
  for (let i = 6; i < headers.length; i++) {
    if (headers[i] && String(headers[i]).toLowerCase().includes("sprint")) {
      sprintColumns.push({ index: i, name: String(headers[i]).trim() });
    }
  }
  
  console.log(`🔍 Found ${sprintColumns.length} sprint columns:`, sprintColumns.map(s => s.name));

  // Create sprint objects with CUMULATIVE totals
  sprintColumns.forEach((sprintCol, sprintIndex) => {
    const sprint = {
      name: sprintCol.name,
      learnerView: [],
      adminView: [],
      learnerTotal: { manual: 0, automated: 0, percentage: 0 },
      adminTotal: { manual: 0, automated: 0, percentage: 0 }
    };

    // Process each test case row (starting from row 2, index 1)
    for (let rowIndex = 1; rowIndex < rawData.length; rowIndex++) {
      const row = rawData[rowIndex];
      if (!row || row.length === 0) continue;

      const category = row[0] ? String(row[0]).trim() : "";

      // Skip the "Total" row
      if (category.toLowerCase().includes("total")) continue;

      const totalManual = parseInt(row[1]) || 0;
      const totalAutomated = parseInt(row[2]) || 0;
      const unsupported = parseInt(row[3]) || 0;
      const yetToAutomate = parseInt(row[4]) || 0;
      const overallPercentage = parseFloat(row[5]) || 0;
      
      // Calculate cumulative automated for this module up to this sprint
      let moduleCumulativeAutomated = 0;
      for (let prevIdx = 0; prevIdx <= sprintIndex; prevIdx++) {
        moduleCumulativeAutomated += parseInt(row[sprintColumns[prevIdx].index]) || 0;
      }

      // Only include modules that have automation in this sprint or previous sprints
      const hasAutomation = moduleCumulativeAutomated > 0;

      if (hasAutomation) {
        const testData = {
          name: category,
          totalManual: totalManual,
          automated: moduleCumulativeAutomated,  // Cumulative automated up to this sprint
          unsupported: unsupported,
          yetToAutomate: yetToAutomate,
          percentage: totalManual > 0 ? parseFloat((moduleCumulativeAutomated / totalManual * 100).toFixed(1)) : 0,
          overallAutomated: totalAutomated,  // Overall automated for reference
          overallPercentage: overallPercentage
        };

        // Categorize by learner or admin view
        if (category.includes("Learner")) {
          sprint.learnerView.push(testData);
          sprint.learnerTotal.manual += totalManual;  // Only count modules with automation
          sprint.learnerTotal.automated += moduleCumulativeAutomated;  // Cumulative
        } else if (category.includes("Admin")) {
          sprint.adminView.push(testData);
          sprint.adminTotal.manual += totalManual;  // Only count modules with automation
          sprint.adminTotal.automated += moduleCumulativeAutomated;  // Cumulative
        }
      }
    }

    // Calculate percentages for totals
    if (sprint.learnerTotal.manual > 0) {
      sprint.learnerTotal.percentage = parseFloat(
        (sprint.learnerTotal.automated / sprint.learnerTotal.manual * 100).toFixed(1)
      );
    }
    if (sprint.adminTotal.manual > 0) {
      sprint.adminTotal.percentage = parseFloat(
        (sprint.adminTotal.automated / sprint.adminTotal.manual * 100).toFixed(1)
      );
    }

    sprints.push(sprint);
  });

  // Calculate overall summary from the totals row
  let totalManual = 0;
  let totalAutomated = 0;
  let totalUnsupported = 0;

  // Get data from row 2 onwards (index 1+)
  for (let rowIndex = 1; rowIndex < rawData.length; rowIndex++) {
    const row = rawData[rowIndex];
    if (!row || !row[0]) continue;
    
    const category = String(row[0]).trim().toLowerCase();
    if (category.includes("total")) {
      // Total row found
      totalManual = parseInt(row[1]) || 0;
      totalAutomated = parseInt(row[2]) || 0;
      totalUnsupported = parseInt(row[3]) || 0;
      break;
    }
  }

  // If no total row, sum from all categories
  if (totalManual === 0 && sprints.length > 0) {
    const latestSprint = sprints[sprints.length - 1];
    totalManual = latestSprint.learnerTotal.manual + latestSprint.adminTotal.manual;
    totalAutomated = latestSprint.learnerTotal.automated + latestSprint.adminTotal.automated;
  }

  // Create "current status" object with OVERALL data (columns B-F)
  const currentStatus = {
    name: 'Current Overall Status',
    learnerView: [],
    adminView: [],
    learnerTotal: { manual: 0, automated: 0, percentage: 0 },
    adminTotal: { manual: 0, automated: 0, percentage: 0 }
  };

  // Read overall data from columns B, C, D, E, F
  for (let rowIndex = 1; rowIndex < rawData.length; rowIndex++) {
    const row = rawData[rowIndex];
    if (!row || !row[0]) continue;
    
    const category = String(row[0]).trim();
    if (category.toLowerCase().includes("total")) continue;

    const totalManual = parseInt(row[1]) || 0;
    const totalAutomated = parseInt(row[2]) || 0;
    const unsupported = parseInt(row[3]) || 0;
    const yetToAutomate = parseInt(row[4]) || 0;
    const overallPercentage = parseFloat(row[5]) || 0;

    const testData = {
      name: category,
      totalManual: totalManual,
      automated: totalAutomated,  // Overall automated (column C)
      unsupported: unsupported,
      yetToAutomate: yetToAutomate,
      percentage: overallPercentage
    };

    if (category.includes("Learner")) {
      currentStatus.learnerView.push(testData);
      currentStatus.learnerTotal.manual += totalManual;
      currentStatus.learnerTotal.automated += totalAutomated;
    } else if (category.includes("Admin")) {
      currentStatus.adminView.push(testData);
      currentStatus.adminTotal.manual += totalManual;
      currentStatus.adminTotal.automated += totalAutomated;
    }
  }

  // Calculate percentages
  if (currentStatus.learnerTotal.manual > 0) {
    currentStatus.learnerTotal.percentage = parseFloat(
      (currentStatus.learnerTotal.automated / currentStatus.learnerTotal.manual * 100).toFixed(1)
    );
  }
  if (currentStatus.adminTotal.manual > 0) {
    currentStatus.adminTotal.percentage = parseFloat(
      (currentStatus.adminTotal.automated / currentStatus.adminTotal.manual * 100).toFixed(1)
    );
  }

  return {
    rawData,
    sprints,
    currentStatus,  // NEW: Overall cumulative data
    summary: {
      totalManualTCs: totalManual,
      totalAutomatedTCs: totalAutomated,
      totalUnsupported: totalUnsupported,
      automationPercentage: totalManual > 0 ? (totalAutomated / totalManual * 100).toFixed(1) : 0
    }
  };
}

// Initial load
loadExcel();

// WebSocket Server
const wss = new WebSocket.Server({ port: 3002 });

wss.on('connection', (ws) => {
  console.log('🔌 Client connected');
  
  // Send current data to newly connected client
  ws.send(JSON.stringify(excelData));
  
  ws.on('close', () => {
    console.log('❌ Client disconnected');
  });
});

function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

// Watch the Excel file for changes
const watcher = chokidar.watch(path.join(__dirname, "data.xlsx"), {
  persistent: true,
  ignoreInitial: true
});

watcher.on("change", () => {
  console.log("📝 Excel file changed, reloading...");
  const updatedData = loadExcel();
  broadcast(updatedData);
  console.log("✅ Broadcasted update to all clients");
});

// REST API (optional)
app.get("/data", (req, res) => {
  res.json(excelData);
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket running on ws://localhost:3002`);
  console.log(`📊 Watching for Excel changes...`);
});

