import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { fetchScenarios, formatINR } from '../api.js';

export default function ComparePage() {
  const [scenarios, setScenarios] = useState([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScenarios()
      .then((data) => {
        setScenarios(data);
        if (data.length >= 1) setLeftId(data[0].id);
        if (data.length >= 2) setRightId(data[1].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const left = scenarios.find((s) => s.id === leftId);
  const right = scenarios.find((s) => s.id === rightId);

  const chartData =
    left && right
      ? left.costs.map((c, idx) => ({
          option: c.name,
          [left.name]: c.total,
          [right.name]: right.costs[idx]?.total ?? 0,
        }))
      : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Compare Two Scenarios</h1>
        <p className="text-sm text-slate-500">
          Select any two saved scenarios to compare recommendations, scaling metrics, and monthly costs.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading scenarios...</div>
      ) : scenarios.length < 2 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-sm text-slate-600 mb-4">
            Save at least two scenarios to compare them side by side.
          </p>
          <Link
            to="/"
            className="inline-flex px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
          >
            Create a Scenario
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Scenario A</span>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.serviceModel} · {s.deploymentModel})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Scenario B</span>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.serviceModel} · {s.deploymentModel})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {left && right && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Metric</th>
                      <th className="py-2 px-4">{left.name}</th>
                      <th className="py-2 px-4">{right.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">Service Model</td>
                      <td className="py-2.5 px-4 font-bold">{left.serviceModel}</td>
                      <td className="py-2.5 px-4 font-bold">{right.serviceModel}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">Deployment Model</td>
                      <td className="py-2.5 px-4">{left.deploymentModel} Cloud</td>
                      <td className="py-2.5 px-4">{right.deploymentModel} Cloud</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">Over-Provisioning Waste</td>
                      <td className="py-2.5 px-4">{left.overProvisioningPct}%</td>
                      <td className="py-2.5 px-4">{right.overProvisioningPct}%</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">Est. Monthly Savings</td>
                      <td className="py-2.5 px-4 text-emerald-700 font-semibold">
                        {formatINR(left.estimatedMonthlySavings)}
                      </td>
                      <td className="py-2.5 px-4 text-emerald-700 font-semibold">
                        {formatINR(right.estimatedMonthlySavings)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">SLA Breach Hours</td>
                      <td className="py-2.5 px-4">{left.slaBreachHours.length}</td>
                      <td className="py-2.5 px-4">{right.slaBreachHours.length}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-slate-600">Peak Instances</td>
                      <td className="py-2.5 px-4">{left.scaling.peakInstances}</td>
                      <td className="py-2.5 px-4">{right.scaling.peakInstances}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4">
                  Monthly Cost Side-by-Side
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="option" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val) => formatINR(val)} />
                      <Legend />
                      <Bar dataKey={left.name} fill="#2563eb" />
                      <Bar dataKey={right.name} fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

