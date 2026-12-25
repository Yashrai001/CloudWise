import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Save, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  TRAFFIC_TEMPLATES,
  CATEGORIES,
  fetchRateCard,
  estimateWorkload,
  saveScenario,
} from '../api.js';
import ResultsDashboard from '../components/ResultsDashboard.jsx';

export default function AnalyzerPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState(TRAFFIC_TEMPLATES);
  const [name, setName] = useState('Campus Portal v2');
  const [users, setUsers] = useState(1200);
  const [category, setCategory] = useState('Campus ERP');
  const [template, setTemplate] = useState('College ERP');
  const [trafficCurve, setTrafficCurve] = useState([...TRAFFIC_TEMPLATES['College ERP']]);
  const [storageGB, setStorageGB] = useState(250);
  const [transferGB, setTransferGB] = useState(500);
  const [requiresOsControl, setRequiresOsControl] = useState(false);
  const [mustStayOnCampus, setMustStayOnCampus] = useState(false);
  const [sensitiveDataOnCampus, setSensitiveDataOnCampus] = useState(false);
  const [sharedAcrossOrgs, setSharedAcrossOrgs] = useState(false);
  const [isStandardizedApp, setIsStandardizedApp] = useState(false);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    let active = true;
    fetchRateCard()
      .then((data) => {
        if (active && data?.templates && Object.keys(data.templates).length > 0) {
          setTemplates(data.templates);
        }
      })
      .catch(() => {
        // Fallback to local TRAFFIC_TEMPLATES when API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const applyTemplate = (tplName) => {
    setTemplate(tplName);
    const source = templates[tplName] || TRAFFIC_TEMPLATES[tplName];
    if (source) setTrafficCurve([...source]);
  };

  const updateHour = (idx, value) => {
    const next = [...trafficCurve];
    next[idx] = Math.max(0, Number(value) || 0);
    setTrafficCurve(next);
  };

  const buildPayload = () => ({
    name,
    users: Number(users),
    category,
    trafficCurve,
    storageGB: Number(storageGB),
    transferGB: Number(transferGB),
    requiresOsControl,
    mustStayOnCampus,
    sensitiveDataOnCampus,
    sharedAcrossOrgs,
    isStandardizedApp,
  });

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setSavedId('');
    setLoading(true);
    try {
      const data = await estimateWorkload(buildPayload());
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const saved = await saveScenario(buildPayload());
      setResult(saved);
      setSavedId(saved.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-brand-900 to-brand-600 rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Cloud Infrastructure Advisor
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
          Analyze Your Workload & Optimize Cloud Costs
        </h1>
        <p className="text-sm sm:text-base text-blue-100 max-w-2xl">
          Configure traffic, storage, and compliance rules to get service & deployment model
          recommendations, 5-way monthly cost estimates, and a 24-hour elastic scaling simulation.
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-900">Workload Configuration</h2>
          <div className="flex flex-wrap gap-2">
            {Object.keys(templates).map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  template === tpl
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tpl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Workload / App Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Number of Users</span>
            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Workload Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Storage (GB)</span>
              <input
                type="number"
                min="0"
                value={storageGB}
                onChange={(e) => setStorageGB(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Transfer (GB)</span>
              <input
                type="number"
                min="0"
                value={transferGB}
                onChange={(e) => setTransferGB(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </label>
          </div>
        </div>

        {/* Governance & Requirements checkboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            {
              label: 'OS-level control required',
              checked: requiresOsControl,
              set: setRequiresOsControl,
            },
            {
              label: 'Data must stay on campus',
              checked: mustStayOnCampus,
              set: setMustStayOnCampus,
            },
            {
              label: 'Sensitive data on campus (Hybrid)',
              checked: sensitiveDataOnCampus,
              set: setSensitiveDataOnCampus,
            },
            {
              label: 'Shared across organizations',
              checked: sharedAcrossOrgs,
              set: setSharedAcrossOrgs,
            },
            {
              label: 'Standardized app (SaaS)',
              checked: isStandardizedApp,
              set: setIsStandardizedApp,
            },
          ].map((item) => (
            <label
              key={item.label}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-medium cursor-pointer transition ${
                item.checked
                  ? 'bg-brand-50 border-brand-300 text-brand-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        {/* 24-hour Traffic Curve Manual Editor */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">
              24-Hour Traffic Curve (Requests Per Second)
            </span>
            <span className="text-[11px] text-slate-500">Edit any hour manually (00–23)</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">
            {trafficCurve.map((val, idx) => (
              <label key={idx} className="block text-center">
                <span className="text-[10px] font-medium text-slate-500">
                  {String(idx).padStart(2, '0')}h
                </span>
                <input
                  type="number"
                  min="0"
                  value={val}
                  onChange={(e) => updateHour(idx, e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs text-center tabular-nums focus:border-brand-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {savedId && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Scenario saved successfully!
            </span>
            <button
              type="button"
              onClick={() => navigate(`/scenario/${savedId}`)}
              className="text-xs font-semibold underline hover:text-emerald-950"
            >
              Open shareable link →
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold shadow-sm hover:bg-brand-700 disabled:opacity-60 transition"
          >
            <Play className="w-4 h-4" />
            {loading ? 'Calculating...' : 'Analyze Workload'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-sm hover:bg-slate-800 disabled:opacity-60 transition"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Scenario'}
          </button>
        </div>
      </form>

      {result && <ResultsDashboard result={result} />}
    </div>
  );
}

