import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { getPredictionsHistory, getPredictionDetails } from '../services/api.js';

export const ClaimHistory = () => {
  const [claims, setClaims] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [isFraudFilter, setIsFraudFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Modal / Drawer state for details
  const [selectedClaim, setSelectedClaim] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const params = { page, page_size: pageSize };
      if (search.trim()) params.search = search.trim();
      if (isFraudFilter !== 'all') params.is_fraud = isFraudFilter === 'fraud';
      if (riskFilter !== 'all') params.risk_level = riskFilter;

      const res = await getPredictionsHistory(params);
      setClaims(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('History fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, isFraudFilter, riskFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const handleOpenDetails = async (claimId) => {
    try {
      const details = await getPredictionDetails(claimId);
      setSelectedClaim(details);
    } catch (err) {
      console.error('Failed to load claim detail:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search Claim Reference ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={isFraudFilter}
              onChange={(e) => {
                setIsFraudFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Outcomes</option>
              <option value="fraud">Fraudulent Flagged</option>
              <option value="legit">Legitimate Cleared</option>
            </select>
          </div>

          <div>
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Risk Tiers</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>

          <button
            onClick={() => {
              setSearch('');
              setIsFraudFilter('all');
              setRiskFilter('all');
              setPage(1);
            }}
            className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Claim ID</th>
                <th className="px-6 py-3.5">Analysis Date</th>
                <th className="px-6 py-3.5">Prediction</th>
                <th className="px-6 py-3.5">Fraud Probability</th>
                <th className="px-6 py-3.5">Risk Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                    <span>Loading prediction history...</span>
                  </td>
                </tr>
              ) : claims.length > 0 ? (
                claims.map((claim) => (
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
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenDetails(claim.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold transition flex items-center space-x-1 ml-auto text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No claim records matching filter criteria found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-900">{claims.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{total}</span> claims
          </div>
          <div className="flex items-center space-x-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide-over Inspection Drawer / Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex justify-end z-50 transition-opacity">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Claim Investigation Docket
                </span>
                <h3 className="text-lg font-bold text-slate-900 font-mono">
                  {selectedClaim.claim_reference_id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedClaim(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Assessment Box */}
            <div
              className={`p-4 rounded-xl border flex items-center space-x-4 ${
                selectedClaim.is_fraud
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div
                className={`p-3 rounded-lg text-white ${
                  selectedClaim.is_fraud ? 'bg-red-600' : 'bg-emerald-600'
                }`}
              >
                {selectedClaim.is_fraud ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold">
                  {selectedClaim.is_fraud
                    ? 'Fraudulent Claim Signal Detected'
                    : 'Legitimate Claim Profile'}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Fraud probability: {(selectedClaim.fraud_probability * 100).toFixed(1)}% (Threshold:{' '}
                  {(selectedClaim.classification_threshold * 100).toFixed(0)}%)
                </p>
              </div>
            </div>

            {/* Key Parameters */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Evaluation Date</span>
                <span className="font-medium text-slate-800">
                  {new Date(selectedClaim.created_at).toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Risk Classification</span>
                <span className="font-semibold text-slate-900">{selectedClaim.risk_level}</span>
              </div>
            </div>

            {/* Submitted Input Snapshot */}
            {selectedClaim.input_data && (
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Input Data Record Snapshot
                </h4>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                  {Object.entries(selectedClaim.input_data).map(([key, val]) => (
                    <div key={key} className="flex justify-between border-b border-slate-200/50 pb-1">
                      <span className="text-slate-500 capitalize">{key.replace('_', ' ')}:</span>
                      <span className="font-semibold text-slate-800">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Explainability Sensitivity Impacts */}
            {selectedClaim.feature_impacts && selectedClaim.feature_impacts.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Sensitivity What-If Impact Summary
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Field</th>
                        <th className="px-3 py-2">What-if Alteration</th>
                        <th className="px-3 py-2 text-right">Probability Shift</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {selectedClaim.feature_impacts.slice(0, 6).map((imp, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-medium">{imp.field}</td>
                          <td className="px-3 py-2 text-slate-500">{imp.what_if_change}</td>
                          <td
                            className={`px-3 py-2 text-right font-mono font-semibold ${
                              imp.change.startsWith('+') ? 'text-red-600' : 'text-emerald-600'
                            }`}
                          >
                            {imp.change}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
