import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAnalytics } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, MapPin, MousePointerClick, Globe, Activity, Loader2 } from 'lucide-react';

const Analytics = () => {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getAnalytics(code);
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [code]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading comprehensive analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-6 rounded-2xl shadow-xl text-center">
        <h3 className="text-xl font-bold mb-2">Error Loading Data</h3>
        <p>{error}</p>
        <Link to="/" className="inline-flex items-center gap-2 mt-4 text-slate-300 hover:text-white underline">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  // Formatting chart data
  const chartData = Object.keys(data.clicksPerDay || {}).map(date => ({
    date: format(parseISO(date), 'MMM dd'),
    clicks: data.clicksPerDay[date]
  }));

  const topCountries = Object.entries(data.clicksByCountry || {})
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white mb-4 transition-colors">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h2 className="text-3xl font-bold flex items-center gap-3">
            Analytics for <span className="text-blue-400">/{code}</span>
          </h2>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
            <MousePointerClick size={24} />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Total Clicks</p>
            <p className="text-3xl font-bold">{data.totalClicks}</p>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <Globe size={24} />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Top Country</p>
            <p className="text-2xl font-bold truncate">
              {topCountries.length > 0 && topCountries[0][0] !== 'unknown' 
                ? topCountries[0][0] 
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Activity Status</p>
            <p className="text-2xl font-bold text-emerald-400">Active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="col-span-2 bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-400" /> Clicks Over Time
          </h3>
          <div className="h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: '#334155', opacity: 0.4}}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  />
                  <Bar dataKey="clicks" fill="url(#colorClicks)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="flex h-full items-center justify-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
                 No click data available yet.
               </div>
            )}
          </div>
        </div>

        {/* Countries */}
        <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <MapPin size={18} className="text-purple-400" /> Top Countries
          </h3>
          <div className="space-y-4">
            {topCountries.length > 0 ? topCountries.map(([country, count], i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-300 bg-slate-700 px-2 py-0.5 rounded">
                    {country}
                  </span>
                </div>
                <div className="font-semibold text-slate-200">{count}</div>
              </div>
            )) : (
              <p className="text-slate-500 text-sm text-center py-4">No location data</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
