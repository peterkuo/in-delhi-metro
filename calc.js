'use strict';

// Single-source-of-truth adapter delegating all India Delhi Metro (DMRC) 2025-2026
// exact integer INR paise (moneyDigits = 2) BigInt calculations to calculator-kit + descriptor.
const InDelhiMetroCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const DMRC_PARAMS = DESCRIPTOR.params.dmrc2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'IN',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const DISTANCE_SLABS = Object.freeze(['km0_2', 'km2_5', 'km5_12', 'km12_21', 'km21_32', 'km32_plus']);
const TIMING_PROFILES = Object.freeze(['peak', 'mixed', 'offpeak']);
const MAX_MON_SAT_DAYS = Number(DMRC_PARAMS.maxMonSatDays);
const MAX_SUNDAY_DAYS = Number(DMRC_PARAMS.maxSundayDays);
const MAX_EXTRA_TRIPS = Number(DMRC_PARAMS.maxExtraTrips);
const SMART_CARD_DEPOSIT_PAISE = Number(DMRC_PARAMS.smartCardDepositPaise);
const TOURIST_1DAY_PAISE = Number(DMRC_PARAMS.tourist1DayPaise);
const TOURIST_3DAY_PAISE = Number(DMRC_PARAMS.tourist3DayPaise);

const SLAB_FARES = Object.freeze(
  Object.fromEntries(
    Object.entries(DMRC_PARAMS.slabFares).map(([k, v]) => [
      k,
      Object.freeze({
        normalBasePaise: Number(v.normalBasePaise),
        sundayBasePaise: Number(v.sundayBasePaise)
      })
    ])
  )
);

const DEFAULT_STATE = Object.freeze({
  distanceSlab: 'km12_21',
  timingProfile: 'peak',
  monSatDays: 5,
  sundayDays: 0,
  extraTrips30d: 2
});

const SCENARIO_PRESETS = Object.freeze({
  shortCommute: Object.freeze({ distanceSlab: 'km2_5', timingProfile: 'peak', monSatDays: 4, sundayDays: 0, extraTrips30d: 2 }),
  dailyOffice: Object.freeze({ distanceSlab: 'km12_21', timingProfile: 'peak', monSatDays: 5, sundayDays: 0, extraTrips30d: 2 }),
  offPeakStudent: Object.freeze({ distanceSlab: 'km5_12', timingProfile: 'offpeak', monSatDays: 5, sundayDays: 1, extraTrips30d: 0 }),
  longCorridor: Object.freeze({ distanceSlab: 'km32_plus', timingProfile: 'mixed', monSatDays: 5, sundayDays: 0, extraTrips30d: 0 })
});

// Sign-after-rounding exact integer-paise INR formatter (Indian numbering: ₹1,935.00; -0.4 paise -> "₹0.00", -1 paise -> "−₹0.01").
function fmtInr(paise, lang = 'hi') {
  const num = Number(paise) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const rupees = Math.floor(roundedMag / 100);
  const remPaise = String(roundedMag % 100).padStart(2, '0');
  const intStr = new Intl.NumberFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(rupees);
  return `${neg}₹${intStr}.${remPaise}`;
}

function fmtSignedInr(paise, lang = 'hi') {
  const num = Number(paise) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const rupees = Math.floor(roundedMag / 100);
  const remPaise = String(roundedMag % 100).padStart(2, '0');
  const intStr = new Intl.NumberFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(rupees);
  return `${sign}₹${intStr}.${remPaise}`;
}

// Strict whole-integer parser for days/trips: rejects empty, negatives, decimals, grouping, or out-of-range.
function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const distanceSlab = DISTANCE_SLABS.includes(obj.distanceSlab) ? obj.distanceSlab : DEFAULT_STATE.distanceSlab;
  const timingProfile = TIMING_PROFILES.includes(obj.timingProfile) ? obj.timingProfile : DEFAULT_STATE.timingProfile;
  const monSatDays = clampInt(obj.monSatDays, 0, MAX_MON_SAT_DAYS, DEFAULT_STATE.monSatDays);
  const sundayDays = clampInt(obj.sundayDays, 0, MAX_SUNDAY_DAYS, DEFAULT_STATE.sundayDays);
  const extraTrips30d = clampInt(obj.extraTrips30d, 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTrips30d);
  return { distanceSlab, timingProfile, monSatDays, sundayDays, extraTrips30d };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    sl: s.distanceSlab,
    tp: s.timingProfile,
    ms: String(s.monSatDays),
    su: String(s.sundayDays),
    ex: String(s.extraTrips30d)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('sl') && !p.has('tp') && !p.has('ms')) return null;

    const sl = p.get('sl') ?? DEFAULT_STATE.distanceSlab;
    const tp = p.get('tp') ?? DEFAULT_STATE.timingProfile;
    if (!DISTANCE_SLABS.includes(sl) || !TIMING_PROFILES.includes(tp)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const ms = parseBounded('ms', 0, MAX_MON_SAT_DAYS, DEFAULT_STATE.monSatDays);
    const su = parseBounded('su', 0, MAX_SUNDAY_DAYS, DEFAULT_STATE.sundayDays);
    const ex = parseBounded('ex', 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTrips30d);
    if ([ms, su, ex].some(x => x === null)) return null;

    return normalizeStateRuntime({ distanceSlab: sl, timingProfile: tp, monSatDays: ms, sundayDays: su, extraTrips30d: ex });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'monSatDays', domId: 'monSatDaysInput', min: 0, max: MAX_MON_SAT_DAYS },
  { stateKey: 'sundayDays', domId: 'sundayDaysInput', min: 0, max: MAX_SUNDAY_DAYS },
  { stateKey: 'extraTrips30d', domId: 'extraTripsInput', min: 0, max: MAX_EXTRA_TRIPS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    normalBasePaise: intOut('normalBasePaise'),
    sundayBasePaise: intOut('sundayBasePaise'),
    normalCardPeakPaise: intOut('normalCardPeakPaise'),
    normalCardOffPeakPaise: intOut('normalCardOffPeakPaise'),
    sundayCardPaise: intOut('sundayCardPaise'),
    weeklyCommuteDays: intOut('weeklyCommuteDays'),
    monSatTrips30d: intOut('monSatTrips30d'),
    normalTrips30d: intOut('normalTrips30d'),
    sundayTrips30d: intOut('sundayTrips30d'),
    totalTrips30d: intOut('totalTrips30d'),
    offPeakTrips30d: intOut('offPeakTrips30d'),
    peakNormalTrips30d: intOut('peakNormalTrips30d'),
    tokenTotalPaise: intOut('tokenTotalPaise'),
    cardPeakTotalPaise: intOut('cardPeakTotalPaise'),
    cardOffPeakTotalPaise: intOut('cardOffPeakTotalPaise'),
    selectedCardTotalPaise: intOut('selectedCardTotalPaise'),
    savingsVsTokenPaise: intOut('savingsVsTokenPaise'),
    offPeakBonusEarnedPaise: intOut('offPeakBonusEarnedPaise'),
    offPeakUpsidePaise: intOut('offPeakUpsidePaise'),
    bestCostPaise: intOut('bestCostPaise'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    costPerTripPaise: intOut('costPerTripPaise'),
    annualSelectedCardPaise: intOut('annualSelectedCardPaise'),
    annualSavingsVsTokenPaise: intOut('annualSavingsVsTokenPaise'),
    depositPaybackTrips: intOut('depositPaybackTrips')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    distanceSlab: cleanRuntime.distanceSlab,
    timingProfile: cleanRuntime.timingProfile,
    monSatDays: String(cleanRuntime.monSatDays),
    sundayDays: String(cleanRuntime.sundayDays),
    extraTrips30d: String(cleanRuntime.extraTrips30d)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeDelhiMetro(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const distanceSlab = src.distanceSlab !== undefined ? src.distanceSlab : DEFAULT_STATE.distanceSlab;
  const timingProfile = src.timingProfile !== undefined ? src.timingProfile : DEFAULT_STATE.timingProfile;
  if (!DISTANCE_SLABS.includes(distanceSlab)) {
    return { ok: false, status: 'invalid', errorField: 'distanceSlab', actionsAllowed: false, snapshot: null };
  }
  if (!TIMING_PROFILES.includes(timingProfile)) {
    return { ok: false, status: 'invalid', errorField: 'timingProfile', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, distanceSlab, timingProfile };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  DISTANCE_SLABS,
  TIMING_PROFILES,
  MAX_MON_SAT_DAYS,
  MAX_SUNDAY_DAYS,
  MAX_EXTRA_TRIPS,
  SMART_CARD_DEPOSIT_PAISE,
  TOURIST_1DAY_PAISE,
  TOURIST_3DAY_PAISE,
  SLAB_FARES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtInr,
  fmtSignedInr,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeDelhiMetro
});
})();

if (typeof module !== 'undefined') {
  module.exports = InDelhiMetroCalc;
}
