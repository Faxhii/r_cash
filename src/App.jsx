import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Eye, Share2, MousePointer, Download } from 'lucide-react';

// --- CONFIGURATION ---
// INSTRUCTIONS:
// 1. Create a NEW Google Sheet for R_Cash
// 2. Add headers: Date, Platform, Views, Shares, Link_Clicks, Est_Installs, Target_Country
// 3. File > Share > Publish to web > Select Tab > CSV
// 4. Paste the link below:
const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAEvSLbW5Rd5iQ4FVaRoBA1m8TnGhmKqmZK4lMSf20GCdwQNe_CkK3wjD7PLrTsfEJSKb35_0ltR0k/pub?gid=0&single=true&output=csv";

const MOCK_DATA = [
  { Date: '2026-01-01', Platform: 'TikTok', Views: 800, Shares: 45, Link_Clicks: 80, Est_Installs: 25, Target_Country: 'USA' },
  { Date: '2026-01-02', Platform: 'Instagram', Views: 1200, Shares: 30, Link_Clicks: 65, Est_Installs: 20, Target_Country: 'UK' },
  { Date: '2026-01-03', Platform: 'TikTok', Views: 2500, Shares: 120, Link_Clicks: 150, Est_Installs: 60, Target_Country: 'Canada' },
];

const ScoreCard = ({ title, value, sub, highlight, icon: Icon }) => (
  <div className={`p-6 rounded-xl relative overflow-hidden group border border-white/10 bg-white/5 backdrop-blur-md ${highlight ? 'border-blue-500/30' : ''}`}>
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
      <Icon className="w-12 h-12 text-white" />
    </div>
    <h3 className="text-gray-400 text-xs font-bold tracking-wider mb-1">{title}</h3>
    <div className={`text-3xl font-bold ${highlight ? 'text-blue-400' : 'text-white'}`}>
      {value}
    </div>
    {sub && <div className="text-xs text-blue-400 mt-1 font-medium">{sub}</div>}
  </div>
);

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [papaLoaded, setPapaLoaded] = useState(false);

  // Dynamically load PapaParse
  useEffect(() => {
    if (window.Papa) {
      setPapaLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js';
    script.async = true;
    script.onload = () => setPapaLoaded(true);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!papaLoaded) return;

    // Check if URL is placeholder
    if (SHEET_URL.includes("PASTE_YOUR")) {
      console.log("Using Mock Data");
      setData(MOCK_DATA);
      setLoading(false);
      return;
    }

    const fetchUrl = `${SHEET_URL}&t=${new Date().getTime()}`;

    window.Papa.parse(fetchUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const cleanData = results.data
          .filter(row => row.Date && row.Platform)
          .map(row => ({
            ...row,
            Platform: row.Platform ? row.Platform.charAt(0).toUpperCase() + row.Platform.slice(1).toLowerCase() : 'Unknown',
            Views: Number(String(row.Views).replace(/,/g, '')) || 0,
            Shares: Number(String(row.Shares).replace(/,/g, '')) || 0,
            Link_Clicks: Number(String(row.Link_Clicks).replace(/,/g, '')) || 0,
            Est_Installs: Number(String(row.Est_Installs).replace(/,/g, '')) || 0,
          }));

        if (cleanData.length === 0) {
          setError("Connected, but no data found. Check Sheet Headers.");
        } else {
          setData(cleanData);
        }
        setLoading(false);
      },
      error: (err) => {
        setError("Failed to load Google Sheet. Check CSV Link.");
        setLoading(false);
      }
    });
  }, [papaLoaded]);

  const totals = useMemo(() => {
    return data.reduce((acc, row) => ({
      views: acc.views + row.Views,
      shares: acc.shares + row.Shares,
      clicks: acc.clicks + row.Link_Clicks,
      installs: acc.installs + row.Est_Installs,
    }), { views: 0, shares: 0, clicks: 0, installs: 0 });
  }, [data]);

  const conversionRate = totals.clicks > 0 ? ((totals.installs / totals.clicks) * 100).toFixed(1) : 0;

  const countryData = useMemo(() => {
    const counts = {};
    data.forEach(row => {
      let country = row.Target_Country ? row.Target_Country.trim() : "Other";
      counts[country] = (counts[country] || 0) + row.Views;
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [data]);

  // BRAND COLORS (Blue for R_Cash)
  const COLORS = ['#3b82f6', '#1d4ed8', '#93c5fd', '#ffffff'];

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-black text-blue-500 animate-pulse">
      Loading R_CASH Data...
    </div>
  );

  if (error) return (
    <div className="flex h-screen items-center justify-center bg-black text-red-500 p-4 text-center">
      <div>
        <p className="text-xl font-bold">Connection Error</p>
        <p>{error}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-6 bg-black text-white font-sans">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-xl">R</div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">R_CASH <span className="text-blue-500">GLOBAL</span></h1>
            <p className="text-gray-400 text-xs tracking-widest">MARKETING COMMAND CENTER</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            <span className="font-bold text-blue-400">LIVE SYSTEM</span>
          </div>
        </div>
      </div>

      {/* SCORECARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <ScoreCard title="TOTAL VIEWS" value={totals.views.toLocaleString()} icon={Eye} />
        <ScoreCard title="TOTAL SHARES" value={totals.shares.toLocaleString()} icon={Share2} />
        <ScoreCard title="LINK CLICKS" value={totals.clicks.toLocaleString()} icon={MousePointer} />
        <ScoreCard title="EST. INSTALLS" value={totals.installs.toLocaleString()} sub={`${conversionRate}% Conv. Rate`} icon={Download} highlight />
      </div>

      {/* MAIN CHARTS AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

        {/* CHART 1: VIRAL GROWTH */}
        <div className="lg:col-span-2 border border-white/10 bg-white/5 backdrop-blur-md rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-blue-500 block"></span>
            Viral Growth Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="Date" stroke="#666" fontSize={12} />
                <YAxis stroke="#666" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="Views" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="Shares" stroke="#ffffff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: COUNTRY BREAKDOWN */}
        <div className="border border-white/10 bg-white/5 backdrop-blur-md rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-white block"></span>
            Reach by Country
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={countryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {countryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABLE: RECENT PERFORMANCE */}
      <div className="border border-white/10 bg-white/5 backdrop-blur-md rounded-xl p-6">
        <h3 className="text-lg font-bold mb-4">Recent Daily Logs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-400">
            <thead className="text-xs uppercase bg-gray-900 text-gray-200">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Shares</th>
                <th className="px-4 py-3">Link Clicks</th>
                <th className="px-4 py-3 text-blue-400">Est. Installs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {data.slice().reverse().slice(0, 5).map((row, i) => (
                <tr key={i} className="hover:bg-gray-900/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-white">{row.Date}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${row.Platform.toLowerCase() === 'tiktok' ? 'bg-pink-900 text-pink-200' : 'bg-blue-900 text-blue-200'}`}>
                      {row.Platform}
                    </span>
                  </td>
                  <td className="px-4 py-3">{row.Views.toLocaleString()}</td>
                  <td className="px-4 py-3">{row.Shares.toLocaleString()}</td>
                  <td className="px-4 py-3">{row.Link_Clicks.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold text-blue-500">+{row.Est_Installs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 text-center text-xs text-gray-600">
        AUTOMATED BY N8N & REACT • R_CASH INTERNAL USE ONLY
      </div>
    </div>
  );
};

export default App;
