import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  ShieldCheck,
  Server,
  AlertTriangle,
  TrendingDown,
  Zap,
  Layers,
  Scale,
} from 'lucide-react';
import { formatINR } from '../api.js';

export default function ResultsDashboard({ result }) {
  if (!result) return null;

  const {
    recommendation,
    costs,
    scaling,
    overProvisioningPct,
    estimatedMonthlySavings,
    slaBreachHours,
    bonus,
  } = result;

  const lowestCost = [...costs].sort((a, b) => a.total - b.total)[0];

  return (
    <div className="space-y-6">
      {/* Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Recommended Service Model
            </span>
            <Server className="w-5 h-5 text-brand-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mb-2">
            {recommendation.serviceModel}
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {recommendation.serviceReason}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Recommended Deployment Model
            </span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mb-2">
            {recommendation.deploymentModel} Cloud
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {recommendation.deploymentReason}
          </p>
        </div>
      </div>

      {/* Recommendation Conflict Alerts */}
      {recommendation.conflicts?.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
            Requirement Priority &amp; Conflicts Resolved
          </div>
          {recommendation.conflicts.map((msg, i) => (
            <p key={i} className="text-sm text-amber-900">
              {msg}
            </p>
          ))}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            Over-Provisioning Waste
          </div>
          <div className="text-2xl font-bold text-slate-900">{overProvisioningPct}%</div>
          <div className="text-xs text-slate-500 mt-0.5">vs fixed peak ({scaling.peakInstances} inst)</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
            <Zap className="w-4 h-4 text-brand-600" />
            Est. Monthly Savings
          </div>
          <div className="text-2xl font-bold text-emerald-700">
            {formatINR(estimatedMonthlySavings)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">elastic vs fixed peak</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
            <AlertTriangle
              className={`w-4 h-4 ${slaBreachHours.length > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
            />
            SLA Breach Hours
          </div>
          <div
            className={`text-2xl font-bold ${
              slaBreachHours.length > 0 ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {slaBreachHours.length} hr{slaBreachHours.length === 1 ? '' : 's'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {slaBreachHours.length > 0
              ? `At ${slaBreachHours.map((h) => `${String(h).padStart(2, '0')}:00`).slice(0, 4).join(', ')}${slaBreachHours.length > 4 ? '…' : ''}`
              : 'No SLA breaches detected'}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
            <Layers className="w-4 h-4 text-indigo-600" />
            Lowest Monthly Cost
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatINR(lowestCost.total)}</div>
          <div className="text-xs text-slate-500 mt-0.5">{lowestCost.name}</div>
        </div>
      </div>

      {/* Elastic Scaling Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              24-Hour Elastic Scaling Simulation
            </h3>
            <p className="text-xs text-slate-500">
              Target 70% utilization · 1-hour scale-up delay · Immediate scale-down · Minimum 1 instance · Capacity 100 RPS
            </p>
          </div>
          {slaBreachHours.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              SLA Breach: {slaBreachHours.map((h) => `${h}:00`).join(', ')}
            </span>
          )}
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scaling.hourlyResults} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="stepAfter"
                dataKey="activeInstances"
                name="Active Instances (1h delay)"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="stepAfter"
                dataKey="requiredInstances"
                name="Required Instances"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="fixedPeakInstances"
                name="Fixed Peak Provisioning"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost Comparison Table + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Monthly Cost Comparison</h3>
          <p className="text-xs text-slate-500 mb-4">30-day month (720 hours) · ABES Cloud rate card</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Option</th>
                <th className="py-2 px-2 text-right">Compute</th>
                <th className="py-2 px-2 text-right">Storage</th>
                <th className="py-2 px-2 text-right">Transfer</th>
                <th className="py-2 pl-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {costs.map((row) => (
                <tr
                  key={row.id}
                  className={row.id === lowestCost.id ? 'bg-emerald-50/60 font-semibold' : ''}
                >
                  <td className="py-2.5 pr-3 text-slate-800 whitespace-nowrap">
                    <div>
                      {row.name}
                      {row.id === lowestCost.id && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">
                          Lowest
                        </span>
                      )}
                    </div>
                    {row.billingMode && (
                      <div className="text-[11px] font-normal text-slate-500">
                        {row.billingMode}
                      </div>
                    )}
                    {row.equivalentOnDemandFullMonth && (
                      <div className="text-[10px] font-normal text-indigo-600">
                        vs {formatINR(row.equivalentOnDemandFullMonth)} full-month on-demand
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-right tabular-nums text-slate-600">
                    {formatINR(row.compute)}
                  </td>
                  <td className="py-2.5 px-2 text-right tabular-nums text-slate-600">
                    {formatINR(row.storage)}
                  </td>
                  <td className="py-2.5 px-2 text-right tabular-nums text-slate-600">
                    {formatINR(row.transfer)}
                  </td>
                  <td className="py-2.5 pl-2 text-right tabular-nums font-bold text-slate-900">
                    {formatINR(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Cost Breakdown Chart</h3>
          <p className="text-xs text-slate-500 mb-4">Compute vs Storage vs Data Transfer (INR/month)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costs} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="compute" name="Compute" stackId="a" fill="#2563eb" />
                <Bar dataKey="storage" name="Storage" stackId="a" fill="#06b6d4" />
                <Bar dataKey="transfer" name="Transfer" stackId="a" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bonus Features */}
      {bonus && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-indigo-600" />
                Bonus: On-Premise Break-Even
              </h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                {bonus.breakEven.breakEvenMonths
                  ? `Break-even: ${bonus.breakEven.breakEvenMonths} mo`
                  : 'Cloud stays cheaper'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              {bonus.breakEven.comparedCloudOption} ({formatINR(bonus.breakEven.cloudMonthlyCost)}/mo) vs On-Premise (
              {formatINR(bonus.breakEven.onPremUpfrontCapex)} upfront + {formatINR(bonus.breakEven.onPremMonthlyOpex)}/mo)
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bonus.breakEven.series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {bonus.breakEven.breakEvenMonths && bonus.breakEven.breakEvenMonths <= 36 && (
                    <ReferenceLine
                      x={`M${Math.round(bonus.breakEven.breakEvenMonths / 3) * 3}`}
                      stroke="#6366f1"
                      strokeDasharray="3 3"
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="cloudCumulative"
                    name={bonus.breakEven.comparedCloudOption}
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="onPremCumulative"
                    name="On-Premise Cumulative"
                    stroke="#ef4444"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-lg font-bold text-slate-900">
                  Bonus: Mixed IaaS Plan
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
                  Auto-Optimized
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                Combines reserved baseline instances (40% discount) with on-demand burst capacity for traffic spikes.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-xs text-slate-500">Reserved Base</div>
                  <div className="text-xl font-bold text-slate-900">
                    {bonus.mixedIaasPlan.reservedBaseInstances} inst
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {formatINR(bonus.mixedIaasPlan.reservedCompute)}/mo
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-xs text-slate-500">On-Demand Burst</div>
                  <div className="text-xl font-bold text-slate-900">
                    {bonus.mixedIaasPlan.onDemandBurstHoursMonth} hrs
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {formatINR(bonus.mixedIaasPlan.onDemandBurstCompute)}/mo
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-brand-50 border border-brand-200 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-brand-700 uppercase">
                  Estimated Mixed Total
                </div>
                <div className="text-xs text-brand-600">
                  Includes storage ({formatINR(bonus.mixedIaasPlan.storage)}) & transfer (
                  {formatINR(bonus.mixedIaasPlan.transfer)})
                </div>
              </div>
              <div className="text-2xl font-extrabold text-brand-900">
                {formatINR(bonus.mixedIaasPlan.total)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

