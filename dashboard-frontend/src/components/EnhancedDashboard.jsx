import { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Activity, TrendingUp, CheckCircle2, Calendar, RefreshCw, Zap, Target, Award,
  Users, Settings, CheckCircle, XCircle, AlertTriangle, List, X, Moon, Sun,
  TrendingDown, Clock, Percent, BarChart3, PieChart as PieChartIcon
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  indigo: '#6366f1',
  teal: '#14b8a6',
  pink: '#ec4899'
};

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
  return 'Sprint';
};

export default function EnhancedDashboard() {
  const [data, setData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [showSprintDetails, setShowSprintDetails] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [filterMonth, setFilterMonth] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');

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
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Card className="w-96 shadow-2xl">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <RefreshCw className="h-12 w-12 animate-spin text-blue-500" />
              <p className="text-lg font-medium">Loading dashboard data...</p>
              <p className="text-sm text-muted-foreground">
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

  // Calculate additional metrics with safety checks
  const latestSprint = data.sprints && data.sprints.length > 0 ? data.sprints[data.sprints.length - 1] : null;
  const previousSprint = data.sprints && data.sprints.length > 1 ? data.sprints[data.sprints.length - 2] : null;

  const latestAutomationRate = latestSprint && latestSprint.learnerTotal && latestSprint.adminTotal
    ? ((latestSprint.learnerTotal.automated + latestSprint.adminTotal.automated) /
       (latestSprint.learnerTotal.manual + latestSprint.adminTotal.manual) * 100).toFixed(1)
    : 0;

  const previousAutomationRate = previousSprint && previousSprint.learnerTotal && previousSprint.adminTotal
    ? ((previousSprint.learnerTotal.automated + previousSprint.adminTotal.automated) /
       (previousSprint.learnerTotal.manual + previousSprint.adminTotal.manual) * 100).toFixed(1)
    : 0;

  const automationTrend = parseFloat(latestAutomationRate) - parseFloat(previousAutomationRate);

  // Prepare chart data
  const monthlyTrendData = data.sprints.map((sprint) => ({
    month: extractMonth(sprint.name),
    automated: sprint.learnerTotal.automated + sprint.adminTotal.automated,
    manual: (sprint.learnerTotal.manual + sprint.adminTotal.manual) -
            (sprint.learnerTotal.automated + sprint.adminTotal.automated),
    total: sprint.learnerTotal.manual + sprint.adminTotal.manual,
    rate: ((sprint.learnerTotal.automated + sprint.adminTotal.automated) /
           (sprint.learnerTotal.manual + sprint.adminTotal.manual) * 100).toFixed(1)
  }));

  const categoryData = [
    { name: 'Automated', value: data.summary.totalAutomatedTCs, color: COLORS.success },
    { name: 'Manual', value: data.summary.totalManualTCs - data.summary.totalAutomatedTCs, color: COLORS.warning }
  ];

  const getAutomationLevel = (percentage) => {
    if (percentage >= 90) return { label: 'Excellent', color: 'bg-green-500', textColor: 'text-green-600' };
    if (percentage >= 70) return { label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-600' };
    if (percentage >= 50) return { label: 'Fair', color: 'bg-yellow-500', textColor: 'text-yellow-600' };
    return { label: 'Needs Work', color: 'bg-red-500', textColor: 'text-red-600' };
  };

  const automationLevel = getAutomationLevel(parseFloat(data.summary.automationPercentage));

  return (
    <div className={`min-h-screen p-4 md:p-6 transition-colors duration-300 ${
      darkMode
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800'
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'
    }`}>
      <div className="max-w-[1920px] mx-auto space-y-6">

        {/* Header with Dark Mode Toggle */}
        <div className={`flex items-center justify-between backdrop-blur-sm rounded-2xl p-4 md:p-6 shadow-lg border transition-colors ${
          darkMode
            ? 'bg-gray-800/80 border-gray-700'
            : 'bg-white/80 border-blue-100'
        }`}>
          <div>
            <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Test Automation Dashboard
            </h1>
            <p className={`mt-2 text-sm md:text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Real-time Metrics & Insights
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-full transition-all ${
                darkMode
                  ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900'
                  : 'bg-gray-800 hover:bg-gray-700 text-yellow-400'
              }`}
            >
              {darkMode ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
            </button>
            <div className="text-right hidden md:block">
              <Badge className={`${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'} text-white px-4 py-2`}>
                {connectionStatus === 'connected' ? '🟢 Live' : '🔴 Offline'}
              </Badge>
              {lastUpdate && (
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Updated: {lastUpdate}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Hero Section - Large Stat Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Hero Card */}
          <Card className={`lg:col-span-2 shadow-2xl border-2 ${
            darkMode ? 'bg-gradient-to-br from-blue-900 to-indigo-900 border-blue-700' : 'bg-gradient-to-br from-blue-600 to-indigo-600 border-blue-400'
          } text-white`}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Target className="h-10 w-10" />
                    <h2 className="text-2xl font-bold">Overall Automation Status</h2>
                  </div>
                  <div className="space-y-2">
                    <div className="text-7xl font-bold">
                      {data.summary.automationPercentage}%
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${automationLevel.color} text-white text-lg px-4 py-2`}>
                        {automationLevel.label}
                      </Badge>
                      {automationTrend !== 0 && (
                        <div className={`flex items-center gap-1 ${automationTrend > 0 ? 'text-green-300' : 'text-red-300'}`}>
                          {automationTrend > 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                          <span className="text-sm font-semibold">{Math.abs(automationTrend).toFixed(1)}% vs last sprint</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                      <p className="text-sm opacity-90">Total Test Cases</p>
                      <p className="text-3xl font-bold mt-1">{data.summary.totalManualTCs}</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                      <p className="text-sm opacity-90">Automated</p>
                      <p className="text-3xl font-bold mt-1">{data.summary.totalAutomatedTCs}</p>
                    </div>
                  </div>
                </div>
                <div className="hidden xl:block">
                  <div className="w-48 h-48 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold">{data.summary.automationPercentage}%</div>
                        <div className="text-xs opacity-75">Automated</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sprint Counter Card */}
          <Card className={`shadow-xl ${
            darkMode
              ? 'bg-gradient-to-br from-purple-900 to-pink-900 border-purple-700'
              : 'bg-gradient-to-br from-purple-600 to-pink-600'
          } text-white border-2`}>
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="h-8 w-8" />
                <h3 className="text-xl font-bold">Active Sprints</h3>
              </div>
              <div className="text-6xl font-bold mb-4">{data.sprints ? data.sprints.length : 0}</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-white/10 rounded-lg p-3">
                  <span className="text-sm">Latest:</span>
                  <span className="font-semibold">{latestSprint ? extractMonth(latestSprint.name) : 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between bg-white/10 rounded-lg p-3">
                  <span className="text-sm">Automation:</span>
                  <span className="font-semibold">{latestAutomationRate}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Flashcards - Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Flashcard 1 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <CheckCircle2 className={`h-8 w-8 mx-auto mb-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
              <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {data.summary.totalAutomatedTCs}
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Automated
              </div>
            </CardContent>
          </Card>

          {/* Flashcard 2 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <Clock className={`h-8 w-8 mx-auto mb-2 ${darkMode ? 'text-orange-400' : 'text-orange-600'}`} />
              <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {data.summary.totalManualTCs - data.summary.totalAutomatedTCs}
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Manual
              </div>
            </CardContent>
          </Card>

          {/* Flashcard 3 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <Percent className={`h-8 w-8 mx-auto mb-2 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {latestAutomationRate}%
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Latest Rate
              </div>
            </CardContent>
          </Card>

          {/* Flashcard 4 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <Users className={`h-8 w-8 mx-auto mb-2 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {latestSprint && latestSprint.learnerTotal ? latestSprint.learnerTotal.percentage.toFixed(0) : 0}%
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Learner View
              </div>
            </CardContent>
          </Card>

          {/* Flashcard 5 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <Settings className={`h-8 w-8 mx-auto mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {latestSprint && latestSprint.adminTotal ? latestSprint.adminTotal.percentage.toFixed(0) : 0}%
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Admin View
              </div>
            </CardContent>
          </Card>

          {/* Flashcard 6 */}
          <Card className={`shadow-lg hover:shadow-xl transition-all cursor-pointer transform hover:scale-105 ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'
          }`}>
            <CardContent className="p-6 text-center">
              <TrendingUp className={`h-8 w-8 mx-auto mb-2 ${
                automationTrend >= 0
                  ? darkMode ? 'text-green-400' : 'text-green-600'
                  : darkMode ? 'text-red-400' : 'text-red-600'
              }`} />
              <div className={`text-3xl font-bold ${
                automationTrend >= 0
                  ? darkMode ? 'text-green-400' : 'text-green-600'
                  : darkMode ? 'text-red-400' : 'text-red-600'
              }`}>
                {automationTrend >= 0 ? '+' : ''}{automationTrend.toFixed(1)}%
              </div>
              <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Trend
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sprint Cards Grid */}
        <Card className={`shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'}`}>
          <CardHeader className={darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className={`flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                  <Calendar className="h-6 w-6" />
                  Sprint Overview
                </CardTitle>
                <CardDescription className={darkMode ? 'text-gray-400' : ''}>
                  Monthly automation progress tracking
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {data.sprints.map((sprint, index) => {
                const month = extractMonth(sprint.name);
                const totalTests = sprint.learnerTotal.manual + sprint.adminTotal.manual;
                const totalAutomated = sprint.learnerTotal.automated + sprint.adminTotal.automated;
                const overallRate = ((totalAutomated / totalTests) * 100).toFixed(1);
                const level = getAutomationLevel(parseFloat(overallRate));

                return (
                  <Card
                    key={index}
                    className={`shadow-lg hover:shadow-2xl transition-all cursor-pointer transform hover:scale-105 border-2 ${
                      darkMode
                        ? 'bg-gray-700 border-gray-600 hover:border-blue-500'
                        : 'bg-gradient-to-br from-white to-blue-50 border-blue-200 hover:border-blue-400'
                    }`}
                    onClick={() => {
                      setSelectedSprint(sprint);
                      setShowSprintDetails(true);
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="text-center space-y-3">
                        <Badge className={`${level.color} text-white px-3 py-1 text-xs`}>
                          Sprint {index + 1}
                        </Badge>
                        <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                          {month}
                        </h3>
                        <div className={`text-4xl font-bold ${level.textColor}`}>
                          {overallRate}%
                        </div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {totalAutomated} / {totalTests}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 dark:bg-gray-700">
                          <div
                            className={`${level.color} h-3 rounded-full transition-all`}
                            style={{ width: `${overallRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Automation Progress Chart */}
          <Card className={`shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'}`}>
            <CardHeader className={darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-green-50 to-emerald-50'}>
              <CardTitle className={`flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                <BarChart3 className="h-6 w-6 text-green-600" />
                Automation Progress by Sprint
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="month" stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                  <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1f2937' : '#fff',
                      border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="automated" fill={COLORS.success} name="Automated" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="manual" fill={COLORS.warning} name="Manual" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Automation Rate Trend */}
          <Card className={`shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'}`}>
            <CardHeader className={darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}>
              <CardTitle className={`flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                <TrendingUp className="h-6 w-6 text-blue-600" />
                Automation Rate Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="month" stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                  <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1f2937' : '#fff',
                      border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke={COLORS.primary}
                    strokeWidth={3}
                    name="Automation %"
                    dot={{ r: 6, fill: COLORS.primary }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Test Cases Distribution Chart */}
        <Card className={`shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'}`}>
          <CardHeader className={darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-purple-50 to-pink-50'}>
            <CardTitle className={`flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              <PieChartIcon className="h-6 w-6 text-purple-600" />
              Test Cases Distribution Over Time
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={monthlyTrendData}>
                <defs>
                  <linearGradient id="colorAutomated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={COLORS.success} stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorManual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="month" stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                <YAxis stroke={darkMode ? '#9ca3af' : '#6b7280'} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#1f2937' : '#fff',
                    border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="automated" stroke={COLORS.success} fillOpacity={1} fill="url(#colorAutomated)" name="Automated" />
                <Area type="monotone" dataKey="manual" stroke={COLORS.warning} fillOpacity={1} fill="url(#colorManual)" name="Manual" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Test Cases Table */}
        <Card className={`shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'}`}>
          <CardHeader className={darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}>
            <CardTitle className={`flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              <List className="h-6 w-6" />
              Test Cases Analysis
            </CardTitle>
            <CardDescription className={darkMode ? 'text-gray-400' : ''}>
              Detailed breakdown with filtering options
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Filters */}
            <div className={`mb-6 p-4 rounded-lg ${
              darkMode ? 'bg-gray-700' : 'bg-gray-50'
            } border ${darkMode ? 'border-gray-600' : 'border-gray-200'}`}>
              <div className="flex flex-wrap items-center gap-4">
                <span className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  Filter:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterMonth('All')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      filterMonth === 'All'
                        ? 'bg-blue-600 text-white'
                        : darkMode
                          ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    All Months
                  </button>
                  {data.sprints.map((sprint, index) => {
                    const month = extractMonth(sprint.name);
                    return (
                      <button
                        key={index}
                        onClick={() => setFilterMonth(month)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          filterMonth === month
                            ? 'bg-indigo-600 text-white'
                            : darkMode
                              ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                              : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {month}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  Category:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterCategory('All')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      filterCategory === 'All'
                        ? 'bg-purple-600 text-white'
                        : darkMode
                          ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    All Categories
                  </button>
                  <button
                    onClick={() => setFilterCategory('Learner View')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                      filterCategory === 'Learner View'
                        ? 'bg-blue-600 text-white'
                        : darkMode
                          ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    Learner View
                  </button>
                  <button
                    onClick={() => setFilterCategory('Admin View')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                      filterCategory === 'Admin View'
                        ? 'bg-purple-600 text-white'
                        : darkMode
                          ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Settings className="h-4 w-4" />
                    Admin View
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`border-b-2 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <tr>
                    <th className={`text-left p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Status</th>
                    <th className={`text-left p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Test Case</th>
                    <th className={`text-left p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Sprint</th>
                    <th className={`text-left p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Category</th>
                    <th className={`text-right p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Total</th>
                    <th className={`text-right p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Automated</th>
                    <th className={`text-right p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Rate</th>
                    <th className={`text-center p-4 font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const allTestCases = [];
                    data.sprints.forEach((sprint) => {
                      const sprintMonth = extractMonth(sprint.name);
                      sprint.learnerView.forEach(tc => {
                        allTestCases.push({ ...tc, category: 'Learner View', sprintMonth });
                      });
                      sprint.adminView.forEach(tc => {
                        allTestCases.push({ ...tc, category: 'Admin View', sprintMonth });
                      });
                    });

                    const filteredTestCases = allTestCases.filter(tc => {
                      const matchesMonth = filterMonth === 'All' || tc.sprintMonth === filterMonth;
                      const matchesCategory = filterCategory === 'All' || tc.category === filterCategory;
                      return matchesMonth && matchesCategory;
                    });

                    filteredTestCases.sort((a, b) => b.percentage - a.percentage);

                    const getStatusInfo = (percentage) => {
                      if (percentage >= 90) return { label: 'Excellent', color: 'bg-green-100 text-green-800', icon: CheckCircle, iconColor: 'text-green-600', barColor: 'bg-green-500' };
                      if (percentage >= 70) return { label: 'Good', color: 'bg-blue-100 text-blue-800', icon: CheckCircle, iconColor: 'text-blue-600', barColor: 'bg-blue-500' };
                      if (percentage >= 50) return { label: 'Fair', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle, iconColor: 'text-yellow-600', barColor: 'bg-yellow-500' };
                      return { label: 'Needs Work', color: 'bg-red-100 text-red-800', icon: XCircle, iconColor: 'text-red-600', barColor: 'bg-red-500' };
                    };

                    return filteredTestCases.map((tc, idx) => {
                      const status = getStatusInfo(tc.percentage);
                      const StatusIcon = status.icon;

                      return (
                        <tr key={idx} className={`border-b transition-colors ${
                          darkMode
                            ? 'border-gray-700 hover:bg-gray-700/50'
                            : 'border-gray-100 hover:bg-blue-50'
                        }`}>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <StatusIcon className={`h-5 w-5 ${status.iconColor}`} />
                              <Badge className={`${status.color} text-xs px-2 py-1`}>
                                {status.label}
                              </Badge>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                              {tc.name.replace('Maestro -> ', '').replace('Maestro-> ', '')}
                            </p>
                          </td>
                          <td className="p-4">
                            <Badge className="bg-indigo-100 text-indigo-700">
                              {tc.sprintMonth}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge className={tc.category === 'Learner View' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}>
                              {tc.category === 'Learner View' ? (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  Learner
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <Settings className="h-3 w-3" />
                                  Admin
                                </span>
                              )}
                            </Badge>
                          </td>
                          <td className="text-right p-4">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                              {tc.totalManual}
                            </span>
                          </td>
                          <td className="text-right p-4">
                            <span className="font-semibold text-green-500">{tc.automated}</span>
                          </td>
                          <td className="text-right p-4">
                            <span className={`text-lg font-bold ${status.iconColor}`}>
                              {tc.percentage}%
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="w-32">
                              <div className={`w-full rounded-full h-2.5 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                <div
                                  className={`${status.barColor} h-2.5 rounded-full transition-all`}
                                  style={{ width: `${tc.percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Sprint Details Modal */}
        {showSprintDetails && selectedSprint && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto ${
              darkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <div className={`sticky top-0 p-6 rounded-t-2xl flex items-center justify-between ${
                darkMode
                  ? 'bg-gradient-to-r from-gray-700 to-gray-600'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600'
              } text-white`}>
                <div>
                  <h2 className="text-3xl font-bold">{extractMonth(selectedSprint.name)} Sprint</h2>
                  <p className="text-blue-100 mt-1">{selectedSprint.name}</p>
                </div>
                <button
                  onClick={() => setShowSprintDetails(false)}
                  className="bg-white/20 hover:bg-white/30 rounded-full p-2"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                    <CardContent className="pt-6 text-center">
                      <p className="text-sm text-blue-600 font-medium">Total Tests</p>
                      <p className="text-3xl font-bold text-blue-900 mt-2">
                        {selectedSprint.learnerTotal.manual + selectedSprint.adminTotal.manual}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-green-50 to-green-100">
                    <CardContent className="pt-6 text-center">
                      <p className="text-sm text-green-600 font-medium">Automated</p>
                      <p className="text-3xl font-bold text-green-900 mt-2">
                        {selectedSprint.learnerTotal.automated + selectedSprint.adminTotal.automated}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                    <CardContent className="pt-6 text-center">
                      <p className="text-sm text-purple-600 font-medium">Learner View</p>
                      <p className="text-3xl font-bold text-purple-900 mt-2">
                        {selectedSprint.learnerTotal.percentage.toFixed(1)}%
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100">
                    <CardContent className="pt-6 text-center">
                      <p className="text-sm text-indigo-600 font-medium">Admin View</p>
                      <p className="text-3xl font-bold text-indigo-900 mt-2">
                        {selectedSprint.adminTotal.percentage.toFixed(1)}%
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Test Cases Lists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                      <CardTitle className="flex items-center gap-2 text-blue-900">
                        <Users className="h-5 w-5" />
                        Learner View Test Cases
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-2">
                      {selectedSprint.learnerView.map((tc, idx) => (
                        <div key={idx} className="p-3 bg-blue-50 rounded-lg">
                          <p className="font-medium text-gray-800">{tc.name.replace('Maestro -> ', '')}</p>
                          <div className="flex items-center justify-between mt-2 text-sm">
                            <span className="text-gray-600">{tc.automated}/{tc.totalManual}</span>
                            <span className={`font-bold ${
                              tc.percentage >= 70 ? 'text-green-600' :
                              tc.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {tc.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                      <CardTitle className="flex items-center gap-2 text-purple-900">
                        <Settings className="h-5 w-5" />
                        Admin View Test Cases
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-2">
                      {selectedSprint.adminView.map((tc, idx) => (
                        <div key={idx} className="p-3 bg-purple-50 rounded-lg">
                          <p className="font-medium text-gray-800">{tc.name.replace('Maestro -> ', '')}</p>
                          <div className="flex items-center justify-between mt-2 text-sm">
                            <span className="text-gray-600">{tc.automated}/{tc.totalManual}</span>
                            <span className={`font-bold ${
                              tc.percentage >= 70 ? 'text-green-600' :
                              tc.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {tc.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
