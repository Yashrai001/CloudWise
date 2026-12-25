import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Trash2, GitCompare, FolderOpen } from 'lucide-react';
import { fetchScenarios, deleteScenario, formatINR } from '../api.js';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchScenarios();
      setScenarios(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteScenario(id);
      setScenarios((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Saved Scenarios</h1>
          <p className="text-sm text-slate-500">
            Reopen any saved workload using its unique shareable URL or compare two scenarios.
          </p>
        </div>
        <Link
          to="/compare"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition self-start"
        >
          <GitCompare className="w-4 h-4" />
          Compare Scenarios
        </Link>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading scenarios...</div>
      ) : scenarios.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-800 mb-1">No scenarios saved yet</h2>
          <p className="text-sm text-slate-500 mb-5">
            Run an analysis on the Analyzer page and click &ldquo;Save Scenario&rdquo; to store it here.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
          >
            Go to Analyzer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((s) => {
            const lowest = [...(s.costs || [])].sort((a, b) => a.total - b.total)[0];
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-slate-900 truncate">{s.name}</h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 shrink-0">
                      {s.serviceModel}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 space-y-1">
                    <div>Deployment: <strong className="text-slate-700">{s.deploymentModel} Cloud</strong></div>
                    <div>Users: <strong className="text-slate-700">{s.workload?.users}</strong> · Category: {s.category}</div>
                    {lowest && (
                      <div>
                        Lowest cost: <strong className="text-emerald-700">{formatINR(lowest.total)}/mo</strong> ({lowest.name})
                      </div>
                    )}
                    <div>Savings: {formatINR(s.estimatedMonthlySavings)}/mo · SLA breaches: {s.slaBreachHours?.length ?? 0}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <Link
                    to={`/scenario/${s.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Scenario
                  </Link>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

