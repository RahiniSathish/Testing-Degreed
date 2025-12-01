import { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  RefreshCw, TrendingUp, CheckCircle2, AlertCircle, Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

// Extract month from sprint name
const extractMonth = (sprintName) => {
  const monthMatch = sprintName.match(/(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)/i);
  if (monthMatch) {
    const month = monthMatch[0];
    const monthMap = {
      'Jan': 'January', 'Feb': 'February', 'Mar': 'March', 'Apr': 'April',
      'May': 'May', 'Jun': 'June', 'Jul': 'July', 'Aug': 'August',
      'Sept': 'September', 'Sep': 'September', 'Oct': 'October',
      'Nov': 'November', 'Dec': 'December'
    };
    return monthMap[month] || month;
  }
  const dateMatch = sprintName.match(/(\d{4})/);
  if (dateMatch) {
    return sprintName.substring(0, 30);
  }
  return 'Sprint';
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3002');

    ws.onopen = () => {
      console.log('✅ WebSocket connected');
      setConnectionStatus('connected');
    };

    ws.onmessage = (event) => {
      const updatedData = JSON.parse(event.data);
      setData(updatedData);
      setLastUpdate(new Date().toLocaleTimeString());
      console.log('📊 Data updated:', updatedData);
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      setConnectionStatus('error');
    };

    ws.onclose = () => {
      console.log('❌ WebSocket disconnected');
      setConnectionStatus('disconnected');
    };

    return () => ws.close();
  }, []);

  if (!data || !data.sprints || data.sprints.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Card className="w-96">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <RefreshCw className="h-12 w-12 animate-spin text-blue-500" />
              <p className="text-lg font-medium">Loading dashboard data...</p>
              <p className="text-sm text-gray-500">
                {connectionStatus === 'connecting' && 'Connecting to server...'}
                {connectionStatus === 'error' && 'Connection error. Please check if backend is running.'}
                {connectionStatus === 'disconnected' && 'Disconnected from server.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get current status (overall) and latest sprint (for comparison)
  const currentStatus = data.currentStatus || data.sprints[data.sprints.length - 1];
  const latestSprint = currentStatus;  // Use currentStatus for display
  const firstSprint = data.sprints[0];

  // Calculate metrics from summary (comes from backend)
  const totalTCs = data.summary.totalManualTCs;
  const totalAutomated = data.summary.totalAutomatedTCs;
  const unsupportedTCs = data.summary.totalUnsupported || 27;
  
  // Calculate automatable tests (total - unsupported)
  const automatableTCs = totalTCs - unsupportedTCs;
  const effectiveAutomationRate = automatableTCs > 0 ? ((totalAutomated / automatableTCs) * 100).toFixed(1) : 0;
  const remainingAutomatable = automatableTCs - totalAutomated;
  
  // Calculate change since first sprint
  const firstSprintAutomated = firstSprint.learnerTotal.automated + firstSprint.adminTotal.automated;
  const changeSinceFirst = totalAutomated - firstSprintAutomated;

  // Overall Automation Progress Over Time
  const automationProgressData = data.sprints.map(sprint => {
    const total = sprint.learnerTotal.manual + sprint.adminTotal.manual;
    const automated = sprint.learnerTotal.automated + sprint.adminTotal.automated;
    return {
      month: extractMonth(sprint.name),
      sprint: sprint.name,
      automation: total > 0 ? ((automated / total) * 100).toFixed(1) : 0
    };
  });

  // Module-wise Automation Status (Latest Sprint)
  const moduleWiseData = [
    ...latestSprint.learnerView.map(item => {
      const automatable = item.totalManual - (item.unsupported || 0);
      const effectivePct = automatable > 0 ? ((item.automated / automatable) * 100) : item.percentage;
      return {
        name: item.name.replace('Maestro -> ', '').replace('Maestro-> ', ''),
        automation: effectivePct,
        overallPct: item.percentage,
        category: 'Learner View'
      };
    }),
    ...latestSprint.adminView.map(item => {
      const automatable = item.totalManual - (item.unsupported || 0);
      const effectivePct = automatable > 0 ? ((item.automated / automatable) * 100) : item.percentage;
      return {
        name: item.name.replace('Maestro -> ', '').replace('Maestro-> ', ''),
        automation: effectivePct,
        overallPct: item.percentage,
        category: 'Admin View'
      };
    })
  ];

  // Test Cases Distribution (Donut Chart)
  const donutChartData = [
    { name: 'Automated Tests', value: totalAutomated, color: '#3b82f6' },
    { name: 'Pending Automation', value: remainingAutomatable, color: '#e5e7eb' }
  ];

  // Sprint-wise Test Case Growth
  const sprintGrowthData = data.sprints.map(sprint => {
    const total = sprint.learnerTotal.manual + sprint.adminTotal.manual;
    const automated = sprint.learnerTotal.automated + sprint.adminTotal.automated;
    return {
      month: extractMonth(sprint.name),
      total: total,
      automated: automated
    };
  });

  // Sprint-by-Sprint Progress
  const sprintProgressData = data.sprints.map((sprint, index) => {
    const total = sprint.learnerTotal.manual + sprint.adminTotal.manual;
    const automated = sprint.learnerTotal.automated + sprint.adminTotal.automated;
    const automationPct = total > 0 ? ((automated / total) * 100).toFixed(1) : 0;
    
    let changeFromPrevious = '-';
    if (index > 0) {
      const prevSprint = data.sprints[index - 1];
      const prevTotal = prevSprint.learnerTotal.manual + prevSprint.adminTotal.manual;
      const prevAutomated = prevSprint.learnerTotal.automated + prevSprint.adminTotal.automated;
      const prevPct = prevTotal > 0 ? ((prevAutomated / prevTotal) * 100).toFixed(1) : 0;
      const change = parseFloat(automationPct) - parseFloat(prevPct);
      if (change > 0) {
        changeFromPrevious = `+${change.toFixed(1)}%`;
      } else if (change < 0) {
        changeFromPrevious = `${change.toFixed(1)}%`;
      } else {
        changeFromPrevious = 'No change';
      }
    }

    return {
      sprint: sprint.name,
      date: extractMonth(sprint.name),
      totalTCs: total,
      automated: automated,
      automationPct: automationPct,
      change: changeFromPrevious
    };
  });

  // Get status for modules (matching image exactly)
  const getStatus = (percentage) => {
    if (percentage >= 100) return { 
      label: 'Complete', 
      progressColor: 'bg-green-500', 
      badgeColor: 'bg-green-500 text-white' 
    };
    if (percentage >= 90) return { 
      label: 'Near Complete', 
      progressColor: 'bg-green-500', 
      badgeColor: 'bg-green-100 text-green-800' 
    };
    if (percentage >= 80) return { 
      label: 'Excellent Progress', 
      progressColor: 'bg-green-500', 
      badgeColor: 'bg-cyan-100 text-cyan-900' 
    };
    // Below 80% = pink/red progress bar
    return { 
      label: 'In Progress', 
      progressColor: 'bg-pink-400', 
      badgeColor: 'bg-pink-100 text-pink-800' 
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Maestro Test Automation Status Report</h1>
              <p className="text-gray-600 mt-2">
                Last updated: {lastUpdate || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                {connectionStatus === 'connected' && (
                  <span className="ml-3 inline-flex items-center gap-1 text-green-600">
                    <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
                    Live Updates
                  </span>
                )}
              </p>
            </div>
            <Badge className={connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'} variant="default">
              {connectionStatus === 'connected' ? '🟢 Connected' : '🔴 Offline'}
            </Badge>
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Effective Automation Rate */}
          <Card className="bg-gradient-to-br from-green-500 to-emerald-400 text-white border-none shadow-xl">
            <CardContent className="pt-6">
              <div className="text-sm font-medium opacity-90 mb-2">Effective Automation Rate</div>
              <div className="text-5xl font-bold">{effectiveAutomationRate}%</div>
              <div className="text-sm mt-2 opacity-90">Of automatable tests ({extractMonth(latestSprint.name)})</div>
            </CardContent>
          </Card>

          {/* Total Test Cases */}
          <Card className="bg-gradient-to-br from-blue-400 to-purple-300 text-white border-none shadow-xl">
            <CardContent className="pt-6">
              <div className="text-sm font-medium opacity-90 mb-2">Total Test Cases</div>
              <div className="text-5xl font-bold">{totalTCs}</div>
              <div className="text-sm mt-2 opacity-90">{automatableTCs} automatable + {unsupportedTCs} unsupported</div>
            </CardContent>
          </Card>

          {/* Automated Tests */}
          <Card className="bg-gradient-to-br from-green-500 to-emerald-400 text-white border-none shadow-xl">
            <CardContent className="pt-6">
              <div className="text-sm font-medium opacity-90 mb-2">Automated Tests</div>
              <div className="text-5xl font-bold">{totalAutomated}</div>
              <div className="text-sm mt-2 opacity-90">
                {changeSinceFirst > 0 ? `+${changeSinceFirst}` : changeSinceFirst} since {extractMonth(firstSprint.name)}
              </div>
            </CardContent>
          </Card>

          {/* Remaining (Automatable) */}
          <Card className="bg-gradient-to-br from-orange-400 to-pink-300 text-white border-none shadow-xl">
            <CardContent className="pt-6">
              <div className="text-sm font-medium opacity-90 mb-2">Remaining (Automatable)</div>
              <div className="text-5xl font-bold">{remainingAutomatable}</div>
              <div className="text-sm mt-2 opacity-90">
                {automatableTCs > 0 ? ((remainingAutomatable / automatableTCs) * 100).toFixed(1) : 0}% of automatable tests
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Automation Trends - Two Charts Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Overall Automation Progress Over Time */}
          <Card className="bg-white shadow-lg border border-gray-200">
            <CardHeader className="bg-blue-50 border-b border-gray-200">
              <CardTitle className="text-xl font-semibold text-gray-800">Overall Automation Progress Over Time</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={automationProgressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    stroke="#9ca3af"
                  />
                  <YAxis 
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    stroke="#9ca3af"
                    label={{ value: 'Automation %', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="automation" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="Automation %"
                    dot={{ r: 5, fill: '#3b82f6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Module-wise Automation Status (Latest) */}
          <Card className="bg-white shadow-lg border border-gray-200">
            <CardHeader className="bg-blue-50 border-b border-gray-200">
              <CardTitle className="text-xl font-semibold text-gray-800">Module-wise Automation Status (Latest)</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={moduleWiseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    stroke="#9ca3af"
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category"
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    stroke="#9ca3af"
                    width={150}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '2px solid #3b82f6', borderRadius: '8px', padding: '8px' }}
                    formatter={(value, name, props) => {
                      const pct = parseFloat(value).toFixed(1);
                      return [`${pct}%`, 'Automation Rate'];
                    }}
                  />
                  <Bar 
                    dataKey="automation" 
                    radius={[0, 8, 8, 0]}
                    label={{ position: 'right', fill: '#1f2937', fontSize: 13, fontWeight: 700, formatter: (value) => `${parseFloat(value).toFixed(0)}%` }}
                  >
                    {moduleWiseData.map((entry, index) => {
                      let color;
                      // Color coding based on automation percentage
                      if (entry.automation >= 100) color = '#10b981';      // Bright Green - 100%
                      else if (entry.automation >= 90) color = '#10b981';  // Green - 90%+
                      else if (entry.automation >= 80) color = '#14b8a6';  // Teal - 80%+
                      else if (entry.automation >= 60) color = '#f59e0b';  // Yellow - 60%+
                      else color = '#ef4444';                              // Red - <60%
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Test Cases Distribution & Sprint-wise Growth */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Test Cases Distribution (Donut Chart) */}
          <Card className="bg-white shadow-lg border border-gray-200">
            <CardHeader className="bg-blue-50 border-b border-gray-200">
              <CardTitle className="text-xl font-semibold text-gray-800">Test Cases Distribution</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={donutChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {donutChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sprint-wise Test Case Growth */}
          <Card className="bg-white shadow-lg border border-gray-200">
            <CardHeader className="bg-blue-50 border-b border-gray-200">
              <CardTitle className="text-xl font-semibold text-gray-800">Sprint-wise Test Case Growth</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sprintGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    stroke="#9ca3af"
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    stroke="#9ca3af"
                    label={{ value: 'Test Cases', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar dataKey="total" fill="#93c5fd" name="Total Test Cases" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="automated" fill="#86efac" name="Automated Tests" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Latest Sprint Details */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader className="bg-blue-50 border-b border-gray-200">
            <CardTitle className="text-2xl font-semibold text-gray-800">
              Latest Sprint: {latestSprint.name}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {extractMonth(latestSprint.name)} • Updates automatically when Google Sheets changes
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Learner View Modules */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Learner View Modules</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="text-left p-3 font-semibold text-gray-700">Module Name</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Total TCs</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Automated</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Overall %</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Effective %</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Progress</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestSprint.learnerView.map((module, idx) => {
                      // Calculate effective % (excluding unsupported tests)
                      const automatable = module.totalManual - (module.unsupported || 0);
                      const effectivePct = automatable > 0 ? ((module.automated / automatable) * 100).toFixed(1) : module.percentage.toFixed(1);
                      const status = getStatus(parseFloat(effectivePct));
                      const remaining = automatable - module.automated;
                      const isBrowseExperiences = module.name.includes('Browse Experiences');
                      
                      return (
                        <>
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium text-gray-800">
                              {module.name.replace('Maestro -> ', '').replace('Maestro-> ', '')}
                              {module.unsupported > 0 && (
                                <div className="text-xs text-gray-500 mt-1">({automatable} automatable)</div>
                              )}
                            </td>
                            <td className="text-center p-3 text-gray-700">{module.totalManual}</td>
                            <td className="text-center p-3 text-green-600 font-semibold">{module.automated}</td>
                            <td className="text-center p-3 text-gray-700">{module.percentage.toFixed(1)}%</td>
                            <td className="text-center p-3 text-blue-600 font-semibold font-bold">{effectivePct}%</td>
                            <td className="p-3">
                              <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                  className={`h-3 rounded-full ${status.progressColor}`}
                                  style={{ width: `${effectivePct}%` }}
                                ></div>
                              </div>
                            </td>
                            <td className="text-center p-3">
                              <Badge className={status.badgeColor}>{status.label}</Badge>
                            </td>
                          </tr>
                          {isBrowseExperiences && module.unsupported > 0 && (
                            <tr>
                              <td colSpan={7} className="p-3">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                  <p className="text-sm text-gray-700">
                                    <span className="font-semibold">Good Progress:</span> {module.automated} of {automatable} automatable tests are completed ({effectivePct}%). The remaining {module.unsupported} test cases cannot be automated with Cypress due to technical limitations (file downloads, third-party integrations, OS-level interactions). Only {remaining} tests remaining to reach 100% of automatable tests!
                                  </p>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Admin View Modules */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Admin View Modules</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-purple-50">
                    <tr>
                      <th className="text-left p-3 font-semibold text-gray-700">Module Name</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Total TCs</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Automated</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Overall %</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Effective %</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Progress</th>
                      <th className="text-center p-3 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestSprint.adminView.map((module, idx) => {
                      // Calculate effective % (excluding unsupported tests)
                      const automatable = module.totalManual - (module.unsupported || 0);
                      const effectivePct = automatable > 0 ? ((module.automated / automatable) * 100).toFixed(1) : module.percentage.toFixed(1);
                      const status = getStatus(parseFloat(effectivePct));
                      
                      return (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-medium text-gray-800">
                            {module.name.replace('Maestro -> ', '').replace('Maestro-> ', '')}
                            {module.unsupported > 0 && (
                              <div className="text-xs text-gray-500 mt-1">({automatable} automatable)</div>
                            )}
                          </td>
                          <td className="text-center p-3 text-gray-700">{module.totalManual}</td>
                          <td className="text-center p-3 text-green-600 font-semibold">{module.automated}</td>
                          <td className="text-center p-3 text-gray-700">{module.percentage.toFixed(1)}%</td>
                          <td className="text-center p-3 text-blue-600 font-semibold font-bold">{effectivePct}%</td>
                          <td className="p-3">
                            <div className="w-full bg-gray-200 rounded-full h-3">
                              <div
                                className={`h-3 rounded-full ${status.progressColor}`}
                                style={{ width: `${effectivePct}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="text-center p-3">
                            <Badge className={status.badgeColor}>{status.label}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sprint-by-Sprint Progress */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader className="bg-blue-50 border-b border-gray-200">
            <CardTitle className="text-xl font-semibold text-gray-800">Sprint-by-Sprint Progress</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="text-left p-4 font-semibold">Sprint</th>
                    <th className="text-center p-4 font-semibold">Total TCs</th>
                    <th className="text-center p-4 font-semibold">Automated</th>
                    <th className="text-center p-4 font-semibold">Automation %</th>
                    <th className="text-center p-4 font-semibold">Change from Previous</th>
                  </tr>
                </thead>
                <tbody>
                  {sprintProgressData.map((sprint, idx) => (
                    <tr key={idx} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-800">{sprint.sprint}</td>
                      <td className="text-center p-4 text-gray-700">{sprint.totalTCs}</td>
                      <td className="text-center p-4 text-green-600 font-semibold">{sprint.automated}</td>
                      <td className="text-center p-4 text-blue-600 font-semibold">{sprint.automationPct}%</td>
                      <td className="text-center p-4">
                        {sprint.change.startsWith('+') ? (
                          <span className="text-green-600 font-semibold">{sprint.change}</span>
                        ) : sprint.change === 'No change' ? (
                          <span className="text-gray-500">{sprint.change}</span>
                        ) : (
                          <span className="text-gray-700">{sprint.change}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Automation Coverage Analysis */}
        <Card className="bg-blue-50 rounded-xl shadow-lg border border-blue-200">
          <CardContent className="pt-6">
            <h3 className="text-xl font-semibold text-blue-900 mb-6">Automation Coverage Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600">{totalAutomated}</div>
                <div className="text-sm font-medium text-gray-700 mt-2">Automated</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-orange-600">{remainingAutomatable}</div>
                <div className="text-sm font-medium text-gray-700 mt-2">Pending (Can Automate)</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-gray-500">{unsupportedTCs}</div>
                <div className="text-sm font-medium text-gray-700 mt-2">Cypress Unsupported</div>
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> {unsupportedTCs} test cases cannot be automated with Cypress due to technical limitations 
                (e.g., file downloads, third-party integrations, OS-level interactions). These are excluded from the effective automation rate calculation.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
