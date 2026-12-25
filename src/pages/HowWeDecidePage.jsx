import React from 'react';
import { Server, ShieldCheck, Calculator, Clock, Cpu } from 'lucide-react';

export default function HowWeDecidePage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">How We Decide</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          CloudWise uses deterministic, transparent rules to recommend service and deployment
          models, simulate elastic scaling, and calculate monthly infrastructure costs using the
          fictional <strong>ABES Cloud Rate Card</strong>.
        </p>
      </div>

      {/* Service Models */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Server className="w-5 h-5 text-brand-600" />
          Service Model Rules (IaaS, PaaS, SaaS)
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
          <li>
            <strong>IaaS (Infrastructure as a Service):</strong> Recommended if{' '}
            <em>OS-level control</em> is required (custom kernels, system daemons, low-level
            networking).
          </li>
          <li>
            <strong>SaaS (Software as a Service):</strong> Recommended if an existing{' '}
            <em>standardized application</em> (e.g., Email, CRM, HR/Payroll) satisfies the
            workload.
          </li>
          <li>
            <strong>PaaS (Platform as a Service):</strong> Recommended otherwise for{' '}
            <em>custom applications</em> that do not require OS-level control.
          </li>
        </ol>
      </section>

      {/* Deployment Models */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          Deployment Model Rules (Public, Private, Hybrid, Community)
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
          <li>
            <strong>Private Cloud:</strong> Recommended if all data must remain entirely on campus
            for strict residency, security, or compliance.
          </li>
          <li>
            <strong>Community Cloud:</strong> Recommended when multiple organizations share
            infrastructure and governance requirements.
          </li>
          <li>
            <strong>Hybrid Cloud:</strong> Recommended when sensitive data remains on campus but
            other application components can run publicly.
          </li>
          <li>
            <strong>Public Cloud:</strong> Recommended otherwise to maximize elasticity and
            minimize upfront capital expense.
          </li>
        </ol>
      </section>

      {/* Scaling Formula */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-600" />
          Instance Calculation Formula
        </h2>
        <div className="rounded-xl bg-slate-900 text-slate-100 p-4 font-mono text-sm overflow-x-auto">
          Required Instances = MAX(1, CEILING(Requests Per Second / (Instance Capacity × 0.70)))
        </div>
        <p className="text-sm text-slate-600">
          Each instance has a rated capacity of <strong>100 RPS</strong>. With a{' '}
          <strong>70% target utilization</strong>, each instance safely handles{' '}
          <strong>70 RPS</strong>. A minimum of <strong>1 instance</strong> is always kept running.
        </p>
      </section>

      {/* Scale-up delay */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-600" />
          One-Hour Scale-Up Delay & SLA Breaches
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Scale-up requests made during hour <em>t</em> become active in hour <em>t + 1</em>{' '}
          (1-hour provisioning delay). Scale-down happens <strong>immediately</strong> when demand
          drops (never below 1 instance). Whenever the active instance count in an hour is lower
          than the required instance count for that hour&apos;s traffic, CloudWise flags that hour
          as an <strong className="text-rose-600">SLA Breach</strong>.
        </p>
      </section>

      {/* Cost Assumptions */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-brand-600" />
          Cost Calculation Assumptions (30-Day Month = 720 Hours)
        </h2>
        <p className="text-xs text-slate-500">
          <strong>Important Billing Distinction:</strong> Reserved IaaS offers a 40% hourly
          discount but is committed for all <strong>720 hours</strong> at peak capacity. On spiky
          workloads, elastic On-Demand IaaS can still be cheaper in total because it only bills
          active elastic hours.
        </p>
        <p className="text-xs text-slate-500">
          <strong>Conflicting Requirements:</strong> Higher-priority constraints take precedence
          and are surfaced explicitly as warnings in the results dashboard (e.g., OS-level control
          overrides SaaS; full on-campus residency overrides Community/Hybrid).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Model</th>
                <th className="py-2 px-3">Compute Rate</th>
                <th className="py-2 px-3">Storage Rate</th>
                <th className="py-2 pl-3">Transfer Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2 pr-3 font-medium">On-Demand IaaS (Small)</td>
                <td className="py-2 px-3">₹4 / inst-hr (100 req/s, elastic)</td>
                <td className="py-2 px-3">₹2 / GB-mo</td>
                <td className="py-2 pl-3">₹5 / GB</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">Reserved IaaS (Small)</td>
                <td className="py-2 px-3">₹2.40 / inst-hr (40% off, 720h committed)</td>
                <td className="py-2 px-3">₹2 / GB-mo</td>
                <td className="py-2 pl-3">₹5 / GB</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">PaaS</td>
                <td className="py-2 px-3">₹6 / inst-hr (150 req/s, elastic)</td>
                <td className="py-2 px-3">₹2 / GB-mo</td>
                <td className="py-2 pl-3">₹5 / GB</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">SaaS</td>
                <td className="py-2 px-3">₹150 / user-mo</td>
                <td className="py-2 px-3">₹2 / GB-mo</td>
                <td className="py-2 pl-3">₹5 / GB</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium">On-Premise</td>
                <td className="py-2 px-3">₹9,666.67 / mo (₹2,40,000 / 36 + ₹3,000)</td>
                <td className="py-2 px-3">₹2 / GB-mo</td>
                <td className="py-2 pl-3">₹5 / GB</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

