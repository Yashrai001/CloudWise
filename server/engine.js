// Official ABES Cloud Rate Card (30-day month = 720 hours)
export const RATE_CARD = {
  currency: 'INR',
  symbol: '₹',
  hoursPerMonth: 720,
  daysPerMonth: 30,
  instanceCapacityRPS: 100, // IaaS Small: 100 req/s
  targetUtilization: 0.7, // 70% target utilization
  minInstances: 1,
  scaleUpDelayHours: 1,
  iaasSizes: {
    small: { name: 'IaaS Small', hourlyRate: 4, capacityRPS: 100 },
    medium: { name: 'IaaS Medium', hourlyRate: 8, capacityRPS: 200 },
    large: { name: 'IaaS Large', hourlyRate: 16, capacityRPS: 400 },
  },
  compute: {
    onDemandIaasPerInstanceHour: 4.0, // IaaS Small: ₹4/hour (100 req/s)
    reservedDiscountRate: 0.4, // 40% discount on compute
    reservedIaasPerInstanceHour: 2.4, // ₹4 × (1 - 0.40) = ₹2.40/hour, committed for 720 hours
    paasPerInstanceHour: 6.0, // PaaS: ₹6/hour (150 req/s)
    paasCapacityRPS: 150,
    saasPerUserMonth: 150, // ₹150/user/month
    onPremiseUpfrontCapex: 240000, // ₹2,40,000 over 36 months
    onPremiseAmortizationMonths: 36,
    onPremiseMonthlyOpex: 3000, // ₹3,000/month recurring
    onPremiseMonthlyAmortized: Math.round(((240000 / 36) + 3000) * 100) / 100, // ₹9,666.67/month
  },
  storage: {
    onDemandIaasPerGBMonth: 2.0,
    reservedIaasPerGBMonth: 2.0,
    paasPerGBMonth: 2.0,
    saasPerGBMonth: 2.0,
    onPremisePerGBMonth: 2.0,
  },
  transfer: {
    onDemandIaasPerGB: 5.0,
    reservedIaasPerGB: 5.0,
    paasPerGB: 5.0,
    saasPerGB: 5.0,
    onPremisePerGB: 5.0,
  },
};

// Predefined 24-hour traffic templates (Requests Per Second for hours 0..23)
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

export function validateWorkloadInput(input = {}) {
  const errors = [];
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) errors.push('Workload/application name is required.');

  const users = Number(input.users);
  if (!Number.isFinite(users) || users < 1) {
    errors.push('Number of users must be a positive number.');
  }

  const category = typeof input.category === 'string' && input.category.trim()
    ? input.category.trim()
    : 'Custom Web App';

  const storageGB = Number(input.storageGB ?? 0);
  if (!Number.isFinite(storageGB) || storageGB < 0) {
    errors.push('Storage requirements (GB) must be 0 or greater.');
  }

  const transferGB = Number(input.transferGB ?? 0);
  if (!Number.isFinite(transferGB) || transferGB < 0) {
    errors.push('Monthly data transfer (GB) must be 0 or greater.');
  }

  const trafficCurve = Array.isArray(input.trafficCurve)
    ? input.trafficCurve.map((v) => Number(v))
    : [];
  if (trafficCurve.length !== 24 || trafficCurve.some((v) => !Number.isFinite(v) || v < 0)) {
    errors.push('Traffic curve must be an array of 24 non-negative numbers (RPS per hour).');
  }

  return {
    valid: errors.length === 0,
    errors,
    normalized: {
      name: name || 'Untitled Workload',
      users: Math.max(1, Math.round(users || 100)),
      category,
      trafficCurve: trafficCurve.length === 24
        ? trafficCurve.map((v) => Math.max(0, Math.round(v)))
        : [...TRAFFIC_TEMPLATES['Uniform Traffic']],
      storageGB: Math.max(0, storageGB || 0),
      transferGB: Math.max(0, transferGB || 0),
      requiresOsControl: Boolean(input.requiresOsControl),
      mustStayOnCampus: Boolean(input.mustStayOnCampus),
      sensitiveDataOnCampus: Boolean(input.sensitiveDataOnCampus),
      sharedAcrossOrgs: Boolean(input.sharedAcrossOrgs),
      isStandardizedApp: Boolean(input.isStandardizedApp),
    },
  };
}

/**
 * FR-02: Recommendation Engine (with explicit priority & conflict explanations)
 */
export function recommendModels(w) {
  const conflicts = [];
  let serviceModel = 'PaaS';
  let serviceReason = '';

  const isSaasCategory = ['Email & Collaboration', 'CRM', 'HR / Payroll', 'Standardized SaaS'].includes(
    w.category
  );
  const wantsSaas = w.isStandardizedApp || isSaasCategory;

  if (w.requiresOsControl) {
    serviceModel = 'IaaS';
    serviceReason =
      'OS-level control is required (highest service priority). IaaS provides full control over virtual machines, operating systems, kernel settings, and networking.';
    if (wantsSaas) {
      conflicts.push(
        'Conflict: You selected both OS-level control and a standardized/SaaS application. OS-level control takes priority, so IaaS is recommended because SaaS does not expose OS access.'
      );
    }
  } else if (wantsSaas) {
    serviceModel = 'SaaS';
    serviceReason =
      'An existing standardized application can satisfy this workload. SaaS eliminates infrastructure management and reduces time to value.';
  } else {
    serviceModel = 'PaaS';
    serviceReason =
      'This is a custom application that does not require OS-level control. PaaS lets your team focus on code while the provider manages runtime and scaling.';
  }

  let deploymentModel = 'Public';
  let deploymentReason = '';

  if (w.mustStayOnCampus) {
    deploymentModel = 'Private';
    deploymentReason =
      'All data must remain entirely on campus (highest deployment priority) for strict residency, security, or compliance requirements.';
    if (w.sharedAcrossOrgs) {
      conflicts.push(
        'Conflict: You selected both "must stay on campus" and "shared across organizations". Strict on-campus residency takes priority, so Private Cloud is recommended over Community Cloud.'
      );
    }
    if (w.sensitiveDataOnCampus) {
      conflicts.push(
        'Note: Both full on-campus residency and sensitive-data Hybrid flags are selected. Private Cloud satisfies both by keeping all components on campus.'
      );
    }
  } else if (w.sharedAcrossOrgs) {
    deploymentModel = 'Community';
    deploymentReason =
      'Multiple organizations share infrastructure and governance requirements, making a Community Cloud cost-effective and compliant.';
    if (w.sensitiveDataOnCampus) {
      conflicts.push(
        'Note: Both shared multi-org governance and sensitive on-campus data are selected. Community Cloud is recommended; evaluate Hybrid controls if strict local isolation is needed.'
      );
    }
  } else if (w.sensitiveDataOnCampus) {
    deploymentModel = 'Hybrid';
    deploymentReason =
      'Sensitive data must stay on campus while other application components can run elastically on the public cloud.';
  } else {
    deploymentModel = 'Public';
    deploymentReason =
      'No strict on-campus residency or multi-org governance constraint applies, so Public Cloud maximizes elasticity and minimizes upfront cost.';
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
    conflicts,
  };
}

/**
 * FR-04: Elastic Scaling Simulator
 * - 70% target utilisation, minimum 1 instance
 * - 1-hour scale-up delay (new instances requested at hour t become active at hour t+1)
 * - Immediate scale-down when demand drops
 */
export function simulateElasticScaling(trafficCurve) {
  const { instanceCapacityRPS, targetUtilization, minInstances } = RATE_CARD;
  const effectiveCapPerInstance = instanceCapacityRPS * targetUtilization; // 70 RPS

  const hourlyResults = [];
  let runningInstances = null;
  let pendingScaleUp = 0;

  // First pass: calculate required instances every hour
  const requiredPerHour = trafficCurve.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / effectiveCapPerInstance))
  );

  const peakInstances = Math.max(...requiredPerHour, minInstances);
  let totalElasticInstanceHours = 0;
  let totalFixedPeakInstanceHours = peakInstances * 24;
  let totalUsefulInstanceHours = 0;
  const slaBreachHours = [];

  for (let hour = 0; hour < 24; hour++) {
    const rps = trafficCurve[hour];
    const required = requiredPerHour[hour];

    if (hour === 0) {
      runningInstances = Math.max(minInstances, required);
      pendingScaleUp = 0;
    } else if (required < runningInstances) {
      // Immediate scale-down when demand drops (never below minInstances)
      runningInstances = Math.max(minInstances, required);
      pendingScaleUp = 0;
    } else {
      // Apply scale-up requested during the previous hour
      runningInstances = Math.max(minInstances, runningInstances + pendingScaleUp);
      pendingScaleUp = 0;
    }

    // Check SLA breach: if active runningInstances < required
    const effectiveCapacity = runningInstances * effectiveCapPerInstance;
    const utilizationPct = effectiveCapacity > 0
      ? Math.round((rps / effectiveCapacity) * 1000) / 10
      : 0;
    const slaBreach = runningInstances < required;
    if (slaBreach) {
      slaBreachHours.push(hour);
    }

    // Request scale-up for next hour (1-hour delay)
    if (required > runningInstances) {
      pendingScaleUp = required - runningInstances;
    }

    const fixedUtilizationPct = Math.round(
      (rps / (peakInstances * effectiveCapPerInstance)) * 1000
    ) / 10;

    totalElasticInstanceHours += runningInstances;
    totalUsefulInstanceHours += rps / effectiveCapPerInstance;

    hourlyResults.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      rps,
      requiredInstances: required,
      activeInstances: runningInstances,
      fixedPeakInstances: peakInstances,
      utilizationPct,
      fixedUtilizationPct,
      slaBreach,
    });
  }

  const overProvisioningPct = totalFixedPeakInstanceHours > 0
    ? Math.max(
        0,
        Math.round(
          ((totalFixedPeakInstanceHours - totalElasticInstanceHours) /
            totalFixedPeakInstanceHours) *
            1000
        ) / 10
      )
    : 0;

  const monthlyInstanceHoursElastic = totalElasticInstanceHours * RATE_CARD.daysPerMonth;
  const monthlyInstanceHoursFixed = totalFixedPeakInstanceHours * RATE_CARD.daysPerMonth;
  const savedInstanceHoursMonth = Math.max(0, monthlyInstanceHoursFixed - monthlyInstanceHoursElastic);
  const estimatedMonthlySavings = Math.round(
    savedInstanceHoursMonth * RATE_CARD.compute.onDemandIaasPerInstanceHour
  );

  const avgElasticInstances = Math.round((totalElasticInstanceHours / 24) * 100) / 100;
  const avgUtilizationElastic = totalElasticInstanceHours > 0
    ? Math.round((totalUsefulInstanceHours / totalElasticInstanceHours) * 1000) / 10
    : 0;

  return {
    hourlyResults,
    peakInstances,
    minInstances,
    avgElasticInstances,
    avgUtilizationElastic,
    totalElasticInstanceHours,
    totalFixedPeakInstanceHours,
    monthlyInstanceHoursElastic,
    monthlyInstanceHoursFixed,
    overProvisioningPct,
    estimatedMonthlySavings,
    slaBreachHours,
  };
}

/**
 * FR-03: Monthly Cost Calculator (30-day month = 720 hours)
 * Reserved IaaS is billed for all 720 committed hours at a 40% discount
 * against equivalent full-month on-demand peak capacity.
 */
export function calculateCosts(w, scaling) {
  const { compute, storage, transfer } = RATE_CARD;
  const elasticHours = scaling.monthlyInstanceHoursElastic;
  const fixedHours = scaling.monthlyInstanceHoursFixed;
  const round2 = (n) => Math.round(n * 100) / 100;

  const onDemand = {
    id: 'on-demand-iaas',
    name: 'On-Demand IaaS',
    billingMode: `Elastic (${elasticHours} inst-hrs/mo)`,
    compute: round2(elasticHours * compute.onDemandIaasPerInstanceHour),
    storage: round2(w.storageGB * storage.onDemandIaasPerGBMonth),
    transfer: round2(w.transferGB * transfer.onDemandIaasPerGB),
  };
  onDemand.total = round2(onDemand.compute + onDemand.storage + onDemand.transfer);

  const equivalentOnDemandFullMonth = round2(fixedHours * compute.onDemandIaasPerInstanceHour);
  const reserved = {
    id: 'reserved-iaas',
    name: 'Reserved IaaS (Small)',
    billingMode: `Fixed Peak 720h (${fixedHours} inst-hrs/mo, 40% off compute)`,
    discountPct: 40,
    equivalentOnDemandFullMonth,
    compute: round2(fixedHours * compute.reservedIaasPerInstanceHour),
    storage: round2(w.storageGB * storage.reservedIaasPerGBMonth),
    transfer: round2(w.transferGB * transfer.reservedIaasPerGB),
  };
  reserved.total = round2(reserved.compute + reserved.storage + reserved.transfer);

  // PaaS capacity is 150 req/s per instance at 70% target utilization
  const paasEffectiveCap = compute.paasCapacityRPS * RATE_CARD.targetUtilization;
  const paasMonthlyHours =
    w.trafficCurve.reduce(
      (sum, rps) => sum + Math.max(RATE_CARD.minInstances, Math.ceil(rps / paasEffectiveCap)),
      0
    ) * RATE_CARD.daysPerMonth;
  const paas = {
    id: 'paas',
    name: 'PaaS',
    billingMode: `Elastic (${paasMonthlyHours} inst-hrs/mo, 150 req/s)`,
    compute: round2(paasMonthlyHours * compute.paasPerInstanceHour),
    storage: round2(w.storageGB * storage.paasPerGBMonth),
    transfer: round2(w.transferGB * transfer.paasPerGB),
  };
  paas.total = round2(paas.compute + paas.storage + paas.transfer);

  const saas = {
    id: 'saas',
    name: 'SaaS',
    billingMode: `Per-user (${w.users} users/mo)`,
    compute: round2(w.users * compute.saasPerUserMonth),
    storage: round2(w.storageGB * storage.saasPerGBMonth),
    transfer: round2(w.transferGB * transfer.saasPerGB),
  };
  saas.total = round2(saas.compute + saas.storage + saas.transfer);

  const onPremise = {
    id: 'on-premise',
    name: 'On-Premise',
    billingMode: 'Amortized fixed monthly',
    compute: round2(compute.onPremiseMonthlyAmortized),
    storage: round2(w.storageGB * storage.onPremisePerGBMonth),
    transfer: round2(w.transferGB * transfer.onPremisePerGB),
  };
  onPremise.total = round2(onPremise.compute + onPremise.storage + onPremise.transfer);

  return [onDemand, reserved, paas, saas, onPremise];
}

/**
 * Bonus 1: Break-Even Analysis (On-Premise vs Best Cloud Option)
 */
export function calculateBreakEven(w, costs) {
  const bestCloud = costs
    .filter((c) => c.id !== 'on-premise')
    .reduce((min, cur) => (cur.total < min.total ? cur : min), costs[0]);

  const onPremUpfront = RATE_CARD.compute.onPremiseUpfrontCapex;
  const onPremMonthlyOpex =
    RATE_CARD.compute.onPremiseMonthlyOpex +
    w.storageGB * RATE_CARD.storage.onPremisePerGBMonth +
    w.transferGB * RATE_CARD.transfer.onPremisePerGB;

  const monthlyDiff = bestCloud.total - onPremMonthlyOpex;
  const breakEvenMonths = monthlyDiff > 0 ? Math.ceil(onPremUpfront / monthlyDiff) : null;

  const series = [];
  for (let m = 0; m <= 36; m += 3) {
    series.push({
      month: m,
      label: `M${m}`,
      cloudCumulative: Math.round(bestCloud.total * m),
      onPremCumulative: Math.round(onPremUpfront + onPremMonthlyOpex * m),
    });
  }

  return {
    comparedCloudOption: bestCloud.name,
    cloudMonthlyCost: bestCloud.total,
    onPremUpfrontCapex: onPremUpfront,
    onPremMonthlyOpex: Math.round(onPremMonthlyOpex),
    breakEvenMonths,
    series,
  };
}

/**
 * Bonus 2: Automatic Mixed Reserved + On-Demand IaaS Plan
 */
export function calculateMixedIaasPlan(w, scaling) {
  const minActive = Math.min(...scaling.hourlyResults.map((h) => h.activeInstances));
  const reservedBaseInstances = Math.max(1, minActive);

  let reservedHoursDay = 0;
  let onDemandBurstHoursDay = 0;

  for (const h of scaling.hourlyResults) {
    reservedHoursDay += reservedBaseInstances;
    if (h.activeInstances > reservedBaseInstances) {
      onDemandBurstHoursDay += h.activeInstances - reservedBaseInstances;
    }
  }

  const days = RATE_CARD.daysPerMonth;
  const reservedCompute =
    reservedHoursDay * days * RATE_CARD.compute.reservedIaasPerInstanceHour;
  const onDemandBurstCompute =
    onDemandBurstHoursDay * days * RATE_CARD.compute.onDemandIaasPerInstanceHour;
  const storageCost = w.storageGB * RATE_CARD.storage.onDemandIaasPerGBMonth;
  const transferCost = w.transferGB * RATE_CARD.transfer.onDemandIaasPerGB;
  const totalMixed = Math.round((reservedCompute + onDemandBurstCompute + storageCost + transferCost) * 100) / 100;

  return {
    reservedBaseInstances,
    reservedHoursMonth: reservedHoursDay * days,
    onDemandBurstHoursMonth: onDemandBurstHoursDay * days,
    reservedCompute: Math.round(reservedCompute * 100) / 100,
    onDemandBurstCompute: Math.round(onDemandBurstCompute * 100) / 100,
    storage: Math.round(storageCost * 100) / 100,
    transfer: Math.round(transferCost * 100) / 100,
    total: totalMixed,
  };
}

export function estimateWorkload(rawInput) {
  const validation = validateWorkloadInput(rawInput);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const workload = validation.normalized;
  const recommendation = recommendModels(workload);
  const scaling = simulateElasticScaling(workload.trafficCurve);
  const costs = calculateCosts(workload, scaling);
  const breakEven = calculateBreakEven(workload, costs);
  const mixedIaasPlan = calculateMixedIaasPlan(workload, scaling);

  return {
    ok: true,
    workload,
    recommendation,
    costs,
    scaling,
    overProvisioningPct: scaling.overProvisioningPct,
    estimatedMonthlySavings: scaling.estimatedMonthlySavings,
    slaBreachHours: scaling.slaBreachHours,
    bonus: {
      breakEven,
      mixedIaasPlan,
    },
    rateCard: RATE_CARD,
    generatedAt: new Date().toISOString(),
  };
}

