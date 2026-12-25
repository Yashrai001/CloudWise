import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { fetchScenarioById } from '../api.js';
import ResultsDashboard from '../components/ResultsDashboard.jsx';

export default function ScenarioDetailPage() {
  const { id } = useParams();
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchScenarioById(id)
      .then(setScenario)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="text-sm text-slate-500">Loading scenario...</div>;
  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-700">
        <div className="font-bold mb-1">Could not load scenario</div>
        <div className="text-sm mb-4">{error}</div>
        <Link to="/scenarios" className="text-sm font-semibold underline">
          ← Back to Saved Scenarios
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div>
          <Link
            to="/scenarios"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Saved Scenarios
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">{scenario.name}</h1>
          <div className="text-xs text-slate-500 mt-0.5">
            ID: <code className="bg-slate-100 px-1.5 py-0.5 rounded">{scenario.id}</code> · Users:{' '}
            {scenario.workload?.users} · Storage: {scenario.workload?.storageGB} GB · Transfer:{' '}
            {scenario.workload?.transferGB} GB
          </div>
        </div>
        <button
          onClick={copyUrl}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 self-start"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Link Copied' : 'Copy Share Link'}
        </button>
      </div>

      <ResultsDashboard result={scenario} />
    </div>
  );
}

