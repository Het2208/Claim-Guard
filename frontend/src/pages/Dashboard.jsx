import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { KPICard } from '../components/dashboard/KPICard.jsx';
import { getDashboardSummary, getDashboardTrends, getPredictionsHistory } from '../services/api.js';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [sumData, trendData, historyData] = await Promise.all([
        getDashboardSummary(),
        getDashboardTrends(14),
        getPredictionsHistory({ page: 1, page_size: 5 }),
      ]);
      setSummary(sumData);
      setTrends(trendData);
      setRecentClaims(historyData.items);
    } catch (err) {
      console.error('Dashboard load failed:', err);
      setError(err?.message || 'Failed to load dashboard metrics from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const DONUT_COLORS = ['#DC2626', '#16A34A'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-medium text-slate-600">Loading claim analytics from database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl max-w-xl mx-auto my-12 text-center">
        <AlertTriangle className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-red-900">Database Synchronization Error</h3>
        <p className="text-xs text-red-700 mt-1 mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Action Banner */}
      <div className="bg-gradient-to-r from-[#172554] to-blue-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Active Defense Ready</span>
          </div>
          <h2 className="text-2xl font-bold mt-1 text-white">Automated Claim Fraud Verification</h2>
          <p className="text-xs text-blue-200/90 mt-1 max-w-xl">
            Evaluate high-risk auto claims using the production HistGradientBoosting ML model with exact 18% threshold precision.
          </p>
        </div>
        <button
          onClick={() => navigate('/analyze')}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-xs transition flex items-center space-x-2 shadow-sm shrink-0"
        >
          <span>Analyze New Claim</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          title="Total Claims Analyzed"
          value={summary?.total_claims ?? 0}
          subtitle="Processed in database"
          icon={FileText}
          variant="primary"
        />
        <KPICard
          title="Fraudulent Detected"
          value={summary?.fraud_claims ?? 0}
          subtitle="Flagged for investigation"
          icon={AlertTriangle}
          variant="danger"
        />
        <KPICard
          title="Legitimate Claims"
          value={summary?.legitimate_claims ?? 0}
          subtitle="Cleared automatically"
          icon={CheckCircle}
          variant="success"
        />
        <KPICard
          title="Fraud Detection Rate"
          value={`${summary?.fraud_rate ?? 0}%`}
          subtitle="Minority threshold (18%)"
          icon={TrendingUp}
          variant="warning"
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fraud vs Legitimate Donut Chart */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Claim Status Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Historical legitimate vs. flagged ratio</p>

          <div className="h-64 flex items-center justify-center">
            {summary && summary.total_claims > 0 && trends?.distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trends.distribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {trends.distribution.map((entry) => (
                      <Cell
                        key={`cell-${entry.name}`}
                        fill={entry.name === 'Fraudulent' ? DONUT_COLORS[0] : DONUT_COLORS[1]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} claims`, name]}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-400">
                No claim records yet in database.
              </div>
            )}
          </div>
        </div>

        {/* Claims Analysis Trend Line Chart */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Analysis Volume & Detection Trends</h3>
              <p className="text-xs text-slate-500">14-day daily claim assessment activity</p>
            </div>
          </div>

          <div className="h-64">
            {trends?.trends && trends.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends.trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey="date"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickFormatter={(val) => val.slice(5)}
                  />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend verticalAlign="top" align="right" height={32} iconType="plainline" />
                  <Line
                    type="monotone"
                    name="Total Claims"
                    dataKey="total"
                    stroke="#2563EB"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    name="Fraud Flagged"
                    dataKey="fraud"
                    stroke="#DC2626"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No trend activity recorded.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Predictions Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Claim Evaluations</h3>
            <p className="text-xs text-slate-500">Live predictions registered in database</p>
          </div>
          <button
            onClick={() => navigate('/history')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View Full History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Reference ID</th>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Outcome</th>
                <th className="px-6 py-3.5">Fraud Probability</th>
                <th className="px-6 py-3.5">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {recentClaims.length > 0 ? (
                recentClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">
                      {claim.claim_reference_id}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(claim.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {claim.is_fraud ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full font-semibold bg-red-50 text-red-700 border border-red-200">
                          Fraudulent
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Legitimate
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium">
                      {(claim.fraud_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          claim.risk_level === 'High'
                            ? 'bg-red-100 text-red-800'
                            : claim.risk_level === 'Medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {claim.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No claims evaluated yet. Submit a claim in the Analyze Claim page to populate real data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
