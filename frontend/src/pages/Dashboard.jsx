import { useState } from 'react';
import { shortenUrl } from '../services/api';
import { Link } from 'react-router-dom';
import { Link as LinkIcon, Calendar, ArrowRight, Loader2, Copy, BarChart2 } from 'lucide-react';

const Dashboard = () => {
  const [url, setUrl] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentUrls, setRecentUrls] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await shortenUrl(url, expiresAt || null);
      setRecentUrls(prev => [response.data, ...prev]);
      setUrl('');
      setExpiresAt('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to shorten URL');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      {/* Left Column: Form */}
      <div>
        <div className="mb-8">
          <h2 className="text-4xl font-extrabold tracking-tight mb-4">
            Shorten your links, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
              expand your reach.
            </span>
          </h2>
          <p className="text-slate-400 text-lg">
            Create fast, reliable, and trackable short links in seconds.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl shadow-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
                <LinkIcon size={16} className="text-blue-400" /> Original URL
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/very/long/url..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
                <Calendar size={16} className="text-blue-400" /> Expiry Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [color-scheme:dark]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Shorten URL
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Recent Links */}
      <div>
        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
          Your Recent Links
          <span className="text-sm px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {recentUrls.length}
          </span>
        </h3>
        
        {recentUrls.length === 0 ? (
          <div className="bg-slate-800/30 border border-slate-700/50 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <LinkIcon size={24} className="text-slate-500" />
            </div>
            <p className="text-slate-400">No links created yet in this session.</p>
            <p className="text-sm text-slate-500 mt-1">Shorten a URL to see it here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentUrls.map((item, index) => (
              <div key={index} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 hover:border-blue-500/30 transition-all group">
                <div className="flex justify-between items-start gap-4 mb-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-400 truncate mb-1" title={item.originalUrl}>
                      {item.originalUrl}
                    </p>
                    <a 
                      href={item.shortUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-lg font-medium text-blue-400 hover:text-blue-300 truncate block"
                    >
                      {item.shortUrl}
                    </a>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(item.shortUrl)}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors"
                    title="Copy to clipboard"
                  >
                    <Copy size={18} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-4 pb-2 border-t border-slate-700/50 pt-4">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    {item.expiresAt ? (
                      <>Expires: {new Date(item.expiresAt).toLocaleDateString()}</>
                    ) : (
                      'Never expires'
                    )}
                  </div>
                  <Link 
                    to={`/analytics/${item.shortCode}`}
                    className="text-sm flex items-center gap-1.5 text-slate-300 hover:text-white bg-slate-700/50 px-3 py-1.5 rounded-lg transition-colors border border-slate-600/50"
                  >
                    <BarChart2 size={16} />
                    View Analytics
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
