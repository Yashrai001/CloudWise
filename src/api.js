export const TRAFFIC_TEMPLATES = {
  'College ERP': [
    15, 10, 8, 8, 10, 20, 45, 95, 210, 320, 380, 350,
    240, 280, 340, 360, 290, 180, 110, 80, 60, 45, 30, 20,
  ],
  'Food Delivery': [
    40, 25, 18, 12, 10, 15, 35, 70, 95, 120, 180, 340,
    460, 390, 210, 140, 170, 240, 380, 520, 490, 360, 190, 95,
  ],
  'E-commerce': [
    50, 35, 25, 20, 22, 35, 65, 110, 180, 240, 290, 320,
    340, 310, 280, 270, 290, 330, 410, 480, 510, 420, 250, 110,
  ],
  'Uniform Traffic': Array(24).fill(150),
};

export const CATEGORIES = [
  'Custom Web App',
  'Campus ERP',
  'E-commerce',
  'Food Delivery',
  'Analytics Platform',
  'Standardized SaaS',
  'CRM',
  'Email & Collaboration',
  'HR / Payroll',
];

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export async function fetchRateCard() {
  const res = await fetch('/api/rate-card');
  if (!res.ok) throw new Error('Failed to load rate card');
  return res.json();
}

export async function estimateWorkload(payload) {
  const res = await fetch('/api/estimate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.details?.join(' ') || data.error || 'Estimation failed');
  return data;
}

export async function saveScenario(payload) {
  const res = await fetch('/api/scenarios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.details?.join(' ') || data.error || 'Save failed');
  return data;
}

export async function fetchScenarios() {
  const res = await fetch('/api/scenarios');
  if (!res.ok) throw new Error('Failed to load scenarios');
  return res.json();
}

export async function fetchScenarioById(id) {
  const res = await fetch(`/api/scenarios/${id}`);
  if (!res.ok) throw new Error('Scenario not found');
  return res.json();
}

export async function deleteScenario(id) {
  const res = await fetch(`/api/scenarios/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete scenario');
  return res.json();
}

