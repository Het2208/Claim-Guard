import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Send,
  TrendingDown,
  TrendingUp,
  Cpu,
  Info,
} from 'lucide-react';
import { submitClaimPrediction } from '../services/api.js';

const INITIAL_FORM_DATA = {
  // Customer
  age_of_driver: 40,
  gender: 'M',
  marital_status: '1',
  safety_rating: 70,
  annual_income: 60000,
  high_education: 1,
  address_change: 0,
  property_status: 'Own',
  zip_code: 50000,

  // Policy
  annual_premium: 1200,
  'policy deductible': 1000,
  past_num_of_claims: 0,

  // Vehicle
  age_of_vehicle: 5,
  vehicle_category: 'Medium',
  vehicle_price: 25000,
  vehicle_color: 'silver',

  // Claim
  claim_date: new Date().toISOString().split('T')[0],
  accident_site: 'Highway',
  liab_prct: 50,
  channel: 'Phone',
  police_report: 1,
  witness_present: 0,
  total_claim: 20000,
  injury_claim: 4000,
  'days open': 9,
  'form defects': 0,
};

export const AnalyzeClaim = () => {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? 0 : parseFloat(value)) : value,
    }));
  };

  const handleRadioChange = (name, val) => {
    setFormData((prev) => ({
      ...prev,
      [name]: val,
    }));
  };

  const handleSubmit = async () => {
    setShowConfirmModal(false);
    setLoading(true);
    setError(null);
    try {
      const pred = await submitClaimPrediction(formData);
      setResult(pred);
    } catch (err) {
      console.error('Prediction failed:', err);
      setError(
        err?.response?.data?.detail || err?.message || 'Error occurred while predicting claim fraud.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header Info */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Claim Fraud Risk Assessment</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Input verified insurance claim features below. The values are processed through the trained ML
            pipeline (imputation, winsorization, Yeo-Johnson power scaling, one-hot encoding, and gradient boosting).
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600">
          <Cpu className="w-4 h-4 text-blue-600" />
          <span>Threshold: 18%</span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Submission Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShowConfirmModal(true);
        }}
        className="space-y-6"
      >
        {/* Section 1: Customer Information */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Policyholder & Driver Information</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Driver Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="age_of_driver"
                min="16"
                max="100"
                step="1"
                required
                value={formData.age_of_driver}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">Allowed range: 16 - 100</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="M">Male (M)</option>
                <option value="F">Female (F)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Marital Status <span className="text-red-500">*</span>
              </label>
              <select
                name="marital_status"
                value={formData.marital_status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="1">Married</option>
                <option value="0">Not Married / Single</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Income ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="annual_income"
                min="1"
                step="100"
                required
                value={formData.annual_income}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">Primary driver income</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Driver Safety Rating <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="safety_rating"
                min="0"
                max="100"
                step="1"
                required
                value={formData.safety_rating}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">Rating index: 0 - 100</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Residential Property Status <span className="text-red-500">*</span>
              </label>
              <select
                name="property_status"
                value={formData.property_status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="Own">Owns Property</option>
                <option value="Rent">Renting</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ZIP Code <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="zip_code"
                min="0"
                max="99999"
                required
                value={formData.zip_code}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">Used for regional group feature</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Higher Education Completed
              </label>
              <div className="flex items-center space-x-4 mt-2">
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="high_education"
                    checked={formData.high_education === 1}
                    onChange={() => handleRadioChange('high_education', 1)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="high_education"
                    checked={formData.high_education === 0}
                    onChange={() => handleRadioChange('high_education', 0)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recent Address Change
              </label>
              <div className="flex items-center space-x-4 mt-2">
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="address_change"
                    checked={formData.address_change === 1}
                    onChange={() => handleRadioChange('address_change', 1)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="address_change"
                    checked={formData.address_change === 0}
                    onChange={() => handleRadioChange('address_change', 0)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Policy & Vehicle Information */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Vehicle Specifications & Policy Details</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="vehicle_price"
                min="100"
                step="100"
                required
                value={formData.vehicle_price}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Age (Years) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="age_of_vehicle"
                min="0"
                max="50"
                step="1"
                required
                value={formData.age_of_vehicle}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Category <span className="text-red-500">*</span>
              </label>
              <select
                name="vehicle_category"
                value={formData.vehicle_category}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="Compact">Compact</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Color <span className="text-red-500">*</span>
              </label>
              <select
                name="vehicle_color"
                value={formData.vehicle_color}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="silver">Silver</option>
                <option value="black">Black</option>
                <option value="gray">Gray</option>
                <option value="white">White</option>
                <option value="red">Red</option>
                <option value="blue">Blue</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Premium ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="annual_premium"
                min="0"
                step="10"
                required
                value={formData.annual_premium}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Policy Deductible ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="policy deductible"
                min="0"
                step="50"
                required
                value={formData['policy deductible']}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Previous Claims Count <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="past_num_of_claims"
                min="0"
                max="50"
                step="1"
                required
                value={formData.past_num_of_claims}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Incident & Claim Details */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Incident & Claim Request Specifics</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Claim Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="claim_date"
                required
                value={formData.claim_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Accident Site <span className="text-red-500">*</span>
              </label>
              <select
                name="accident_site"
                value={formData.accident_site}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="Highway">Highway</option>
                <option value="Local">Local Street</option>
                <option value="Parking Lot">Parking Lot</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reporting Channel <span className="text-red-500">*</span>
              </label>
              <select
                name="channel"
                value={formData.channel}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                <option value="Phone">Phone</option>
                <option value="Online">Online Portal</option>
                <option value="Broker">Broker</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Liability Percentage (%) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="liab_prct"
                min="0"
                max="100"
                step="1"
                required
                value={formData.liab_prct}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Claim Amount ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="total_claim"
                min="0"
                step="100"
                required
                value={formData.total_claim}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Injury Claim Amount ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="injury_claim"
                min="0"
                step="100"
                required
                value={formData.injury_claim}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Days Claim Open <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="days open"
                min="0"
                step="0.5"
                required
                value={formData['days open']}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Form Defects Detected <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="form defects"
                min="0"
                max="50"
                step="1"
                required
                value={formData['form defects']}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Police Report Filed
              </label>
              <div className="flex items-center space-x-4 mt-2">
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="police_report"
                    checked={formData.police_report === 1}
                    onChange={() => handleRadioChange('police_report', 1)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="police_report"
                    checked={formData.police_report === 0}
                    onChange={() => handleRadioChange('police_report', 0)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Independent Witness Present
              </label>
              <div className="flex items-center space-x-4 mt-2">
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="witness_present"
                    checked={formData.witness_present === 1}
                    onChange={() => handleRadioChange('witness_present', 1)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="radio"
                    name="witness_present"
                    checked={formData.witness_present === 0}
                    onChange={() => handleRadioChange('witness_present', 0)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition flex items-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Form</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? 'Evaluating Model...' : 'Assess Claim Risk'}</span>
          </button>
        </div>
      </form>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">Confirm Claim Submission</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              You are about to submit claim details for automatic inference against the production vehicle fraud
              detection pipeline. The result will be stored permanently in the audit database.
            </p>
            <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1 mb-5 border border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Total Claim:</span>
                <span className="font-semibold text-slate-900">${formData.total_claim.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Driver Annual Income:</span>
                <span className="font-semibold text-slate-900">${formData.annual_income.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Vehicle:</span>
                <span className="font-semibold text-slate-900">
                  {formData.vehicle_category} ({formData.vehicle_color})
                </span>
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2 bg-blue-600 rounded-lg text-xs font-semibold text-white hover:bg-blue-700 transition shadow-xs"
              >
                Proceed with Evaluation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Results Panel */}
      {result && (
        <div
          className={`rounded-2xl border p-6 shadow-sm transition-all ${
            result.is_fraud
              ? 'bg-red-50/40 border-red-200'
              : 'bg-emerald-50/40 border-emerald-200'
          }`}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
            <div className="flex items-center space-x-3">
              <div
                className={`p-3 rounded-xl text-white ${
                  result.is_fraud ? 'bg-red-600 shadow-md shadow-red-200' : 'bg-emerald-600 shadow-md shadow-emerald-200'
                }`}
              >
                {result.is_fraud ? (
                  <ShieldAlert className="w-7 h-7" />
                ) : (
                  <CheckCircle2 className="w-7 h-7" />
                )}
              </div>
              <div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    result.is_fraud
                      ? 'bg-red-100 text-red-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {result.is_fraud ? 'Flagged for Investigation' : 'Verified as Legitimate'}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {result.is_fraud ? 'Potential Fraudulent Claim Detected' : 'Claim Cleared for Standard Processing'}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Ref ID: <span className="font-semibold text-slate-800">{result.claim_reference_id}</span> • Model: {result.model_version}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs text-slate-400 block">Evaluated At</span>
              <span className="text-xs font-medium text-slate-700">
                {new Date(result.created_at).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Metric Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 my-6">
            <div className="bg-white rounded-xl p-4 border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Fraud Probability</p>
              <p
                className={`text-2xl font-extrabold mt-1 ${
                  result.is_fraud ? 'text-red-600' : 'text-slate-800'
                }`}
              >
                {(result.fraud_probability * 100).toFixed(1)}%
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Legitimate Probability</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {(result.legitimate_probability * 100).toFixed(1)}%
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Decision Threshold</p>
              <p className="text-2xl font-extrabold text-blue-600 mt-1">
                {(result.classification_threshold * 100).toFixed(0)}%
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Risk Classification</p>
              <p
                className={`text-2xl font-extrabold mt-1 ${
                  result.risk_level === 'High'
                    ? 'text-red-600'
                    : result.risk_level === 'Medium'
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
              >
                {result.risk_level}
              </p>
            </div>
          </div>

          {/* Local Sensitivity Explainability Analysis */}
          {result.feature_impacts && result.feature_impacts.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 mt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Info className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Local Sensitivity Analysis (One-At-A-Time What-If Scenarios)
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400">Model Sensitivity</span>
              </div>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Calculated directly by passing one-factor alterations of this claim through the unchanged trained pipeline.
                Shows the change in predicted fraud probability for each field adjustment.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">Field</th>
                      <th className="px-4 py-2.5">Hypothetical Change</th>
                      <th className="px-4 py-2.5">New Fraud Probability</th>
                      <th className="px-4 py-2.5 text-right">Probability Shift</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.feature_impacts.slice(0, 8).map((imp, idx) => {
                      const isPositive = imp.change.startsWith('+');
                      return (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="px-4 py-2.5 font-semibold text-slate-800">{imp.field}</td>
                          <td className="px-4 py-2.5 text-slate-600">{imp.what_if_change}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-700">{imp.fraud_probability}</td>
                          <td className="px-4 py-2.5 text-right font-semibold font-mono">
                            <span
                              className={`inline-flex items-center space-x-1 ${
                                isPositive ? 'text-red-600' : 'text-emerald-600'
                              }`}
                            >
                              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              <span>{imp.change}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
