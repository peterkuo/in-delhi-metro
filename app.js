'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const dmrcCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof InDelhiMetroCalc !== 'undefined' ? InDelhiMetroCalc : null);

if (!dmrcCalcMod) {
  throw new Error('InDelhiMetroCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  DISTANCE_SLABS,
  TIMING_PROFILES,
  MAX_MON_SAT_DAYS,
  MAX_SUNDAY_DAYS,
  MAX_EXTRA_TRIPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtInr,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = dmrcCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal, slabHint, and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barTokenVal',
    'barCardPeakVal',
    'barCardOffPeakVal',
    'tripsOut',
    'tripsSub',
    'costPerTripOut',
    'costPerTripSub',
    'cardSavingsOut',
    'cardSavingsSub',
    'offPeakBonusOut',
    'offPeakBonusSub',
    'slabHint',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    distanceSlab: { type: 'enum', options: [...DISTANCE_SLABS], default: DEFAULT_STATE.distanceSlab },
    timingProfile: { type: 'enum', options: [...TIMING_PROFILES], default: DEFAULT_STATE.timingProfile },
    monSatDays: { type: 'int', min: 0, max: MAX_MON_SAT_DAYS, default: DEFAULT_STATE.monSatDays },
    sundayDays: { type: 'int', min: 0, max: MAX_SUNDAY_DAYS, default: DEFAULT_STATE.sundayDays },
    extraTrips30d: { type: 'int', min: 0, max: MAX_EXTRA_TRIPS, default: DEFAULT_STATE.extraTrips30d }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['shortCommute', 'presetShortCommuteBtn'],
    ['dailyOffice', 'presetDailyOfficeBtn'],
    ['offPeakStudent', 'presetOffPeakStudentBtn'],
    ['longCorridor', 'presetLongCorridorBtn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.distanceSlab === preset.distanceSlab &&
        state.timingProfile === preset.timingProfile &&
        state.monSatDays === preset.monSatDays &&
        state.sundayDays === preset.sundayDays &&
        state.extraTrips30d === preset.extraTrips30d
      ) {
        return key;
      }
    }
    return null;
  }

  function slabLabelFor(slab, t) {
    const map = {
      km0_2: t.slabKm0_2Short,
      km2_5: t.slabKm2_5Short,
      km5_12: t.slabKm5_12Short,
      km12_21: t.slabKm12_21Short,
      km21_32: t.slabKm21_32Short,
      km32_plus: t.slabKm32PlusShort
    };
    return map[slab] || t.slabKm12_21Short;
  }

  function timingLabelFor(profile, t) {
    if (profile === 'offpeak') return t.timingOffPeakShort;
    if (profile === 'mixed') return t.timingMixedShort;
    return t.timingPeakShort;
  }

  function selectedOptionNameFor(profile, t) {
    if (profile === 'offpeak') return t.optNameCardOffPeak;
    if (profile === 'mixed') return t.optNameCardMixed;
    return t.optNameCardPeak;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'in-delhi-metro',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'monSatDaysInput',
        field: 'monSatDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_MON_SAT_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'monSatDaysDown',
        stepUpId: 'monSatDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_MON_SAT_DAYS
      },
      {
        id: 'sundayDaysInput',
        field: 'sundayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_SUNDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'sundayDaysDown',
        stepUpId: 'sundayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_SUNDAY_DAYS
      },
      {
        id: 'extraTripsInput',
        field: 'extraTrips30d',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_EXTRA_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'extraTripsDown',
        stepUpId: 'extraTripsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_TRIPS
      }
    ],
    segmented: [
      {
        selector: '[data-distance-slab]',
        datasetKey: 'distanceSlab',
        field: 'distanceSlab'
      },
      {
        selector: '[data-timing-profile]',
        datasetKey: 'timingProfile',
        field: 'timingProfile'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');
      const slabHint = el('slabHint');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const bTokLbl = el('barTokenLabel');
        if (bTokLbl) bTokLbl.textContent = t.barTokenLabel;
        const bPeakLbl = el('barCardPeakLabel');
        if (bPeakLbl) bPeakLbl.textContent = t.barCardPeakLabel;
        const bOffLbl = el('barCardOffPeakLabel');
        if (bOffLbl) bOffLbl.textContent = t.barCardOffPeakLabel;

        for (const fillId of ['barTokenFill', 'barCardPeakFill', 'barCardOffPeakFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barTokenVal', 'barCardPeakVal', 'barCardOffPeakVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      if (slabHint) {
        slabHint.textContent = t.slabHintFmt
          .replaceAll('{slab}', slabLabelFor(state.distanceSlab, t))
          .replaceAll('{normalBase}', fmtInr(res.normalBasePaise, lang))
          .replaceAll('{cardPeak}', fmtInr(res.normalCardPeakPaise, lang))
          .replaceAll('{cardOffPeak}', fmtInr(res.normalCardOffPeakPaise, lang))
          .replaceAll('{sunBase}', fmtInr(res.sundayBasePaise, lang))
          .replaceAll('{sunCard}', fmtInr(res.sundayCardPaise, lang));
      }

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const isSundayOnly = res.normalTrips30d === 0 && res.sundayTrips30d > 0;
      const selectedName = isSundayOnly
        ? t.optNameCardSunday
        : selectedOptionNameFor(state.timingProfile, t);
      heroOut.textContent = `${selectedName} · ${fmtInr(res.selectedCardTotalPaise, lang)}${t.per30dSuffix}`;

      if (res.totalTrips30d === 0) {
        el('savingsInlineOut').textContent = t.subMetricZeroFmt;
      } else {
        el('savingsInlineOut').textContent = t.subMetricSavingsFmt
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang))
          .replaceAll('{token}', t.optNameToken)
          .replaceAll('{perTrip}', fmtInr(res.costPerTripPaise, lang))
          .replaceAll('{trips}', String(res.totalTrips30d));
      }

      pill.dataset.status = 'ok';
      if (res.totalTrips30d === 0) {
        pill.textContent = t.statusZeroTrips;
      } else if (isSundayOnly) {
        pill.textContent = t.statusSundayTieFmt
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang));
      } else {
        pill.textContent = t.statusSavingsFmt
          .replaceAll('{profile}', timingLabelFor(state.timingProfile, t))
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang));
      }

      // Dynamic 3-way bar comparison (tie-aware on Sunday-only where Peak == Off-Peak at -10%)
      const isMixed = state.timingProfile === 'mixed' && !isSundayOnly;
      el('barTokenLabel').textContent = t.barTokenLabelFmt.replaceAll('{trips}', String(res.totalTrips30d));
      el('barCardPeakLabel').textContent = isSundayOnly ? t.barCardSundayPeakLabelFmt : t.barCardPeakLabelFmt;
      el('barCardOffPeakLabel').textContent = isSundayOnly
        ? t.barCardSundayOffPeakLabelFmt
        : (isMixed ? t.barCardMixedLabelFmt : t.barCardOffPeakLabelFmt);

      const bar3Amount = isMixed ? res.selectedCardTotalPaise : res.cardOffPeakTotalPaise;
      const maxCost = Math.max(res.tokenTotalPaise, res.cardPeakTotalPaise, bar3Amount, 1);
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const minBarCost = Math.min(res.tokenTotalPaise, res.cardPeakTotalPaise, bar3Amount);
      const barSpecs = [
        ['barTokenFill', 'barTokenVal', res.tokenTotalPaise, res.totalTrips30d === 0],
        ['barCardPeakFill', 'barCardPeakVal', res.cardPeakTotalPaise, res.totalTrips30d > 0 && res.cardPeakTotalPaise === minBarCost],
        ['barCardOffPeakFill', 'barCardOffPeakVal', bar3Amount, res.totalTrips30d > 0 && bar3Amount === minBarCost]
      ];
      for (const [fillId, valId, amount, isWin] of barSpecs) {
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtInr(amount, lang);
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{total}', String(res.totalTrips30d));
      el('tripsSub').textContent = t.kpiTripsSubFmt
        .replaceAll('{normal}', String(res.normalTrips30d))
        .replaceAll('{sunday}', String(res.sundayTrips30d))
        .replaceAll('{days}', String(res.weeklyCommuteDays));

      el('costPerTripOut').textContent = fmtInr(res.costPerTripPaise, lang);
      el('costPerTripSub').textContent = t.kpiPerTripSubFmt
        .replaceAll('{annual}', fmtInr(res.annualSelectedCardPaise, lang));

      el('cardSavingsOut').textContent = fmtInr(res.savingsVsTokenPaise, lang);
      el('cardSavingsSub').textContent = t.kpiCardSavingsSubFmt
        .replaceAll('{annualSave}', fmtInr(res.annualSavingsVsTokenPaise, lang))
        .replaceAll('{payback}', String(res.depositPaybackTrips));

      if (state.timingProfile === 'peak') {
        el('offPeakBonusOut').textContent = fmtInr(res.offPeakUpsidePaise, lang);
        el('offPeakBonusSub').textContent = res.normalTrips30d > 0
          ? t.kpiOffPeakPotentialSubFmt
          : t.kpiOffPeakSundayNoneSubFmt;
      } else {
        el('offPeakBonusOut').textContent = fmtInr(res.offPeakBonusEarnedPaise, lang);
        el('offPeakBonusSub').textContent = res.offPeakUpsidePaise > 0
          ? t.kpiOffPeakMixedSubFmt.replaceAll('{upside}', fmtInr(res.offPeakUpsidePaise, lang))
          : (res.normalTrips30d > 0 ? t.kpiOffPeakMaxSubFmt : t.kpiOffPeakSundayNoneSubFmt);
      }

      // Contextual insight banner (tie-aware, Sunday-only aware, dynamic copy)
      banner.dataset.tone = state.timingProfile === 'offpeak' ? 'ok' : 'info';
      if (res.totalTrips30d === 0) {
        banner.textContent = t.insightZeroTripsFmt;
      } else if (res.normalTrips30d === 0 && res.sundayTrips30d > 0) {
        banner.textContent = t.insightSundayOnlyFmt
          .replaceAll('{trips}', String(res.sundayTrips30d))
          .replaceAll('{sunCard}', fmtInr(res.sundayCardPaise, lang))
          .replaceAll('{sunBase}', fmtInr(res.sundayBasePaise, lang))
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang));
      } else if (state.timingProfile === 'peak') {
        banner.textContent = t.insightPeakFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{cardTotal}', fmtInr(res.selectedCardTotalPaise, lang))
          .replaceAll('{tokenTotal}', fmtInr(res.tokenTotalPaise, lang))
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang))
          .replaceAll('{upside}', fmtInr(res.offPeakUpsidePaise, lang))
          .replaceAll('{offPeakTotal}', fmtInr(res.cardOffPeakTotalPaise, lang));
      } else if (state.timingProfile === 'mixed') {
        banner.textContent = t.insightMixedFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{offTrips}', String(res.offPeakTrips30d))
          .replaceAll('{cardTotal}', fmtInr(res.selectedCardTotalPaise, lang))
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang))
          .replaceAll('{bonus}', fmtInr(res.offPeakBonusEarnedPaise, lang))
          .replaceAll('{upside}', fmtInr(res.offPeakUpsidePaise, lang));
      } else {
        banner.textContent = t.insightOffPeakFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{cardTotal}', fmtInr(res.selectedCardTotalPaise, lang))
          .replaceAll('{tokenTotal}', fmtInr(res.tokenTotalPaise, lang))
          .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang))
          .replaceAll('{bonus}', fmtInr(res.offPeakBonusEarnedPaise, lang))
          .replaceAll('{annualSave}', fmtInr(res.annualSavingsVsTokenPaise, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const slabLabel = slabLabelFor(state.distanceSlab, t);
      const timingLabel = timingLabelFor(state.timingProfile, t);
      const summary = t.summaryTemplate
        .replaceAll('{slab}', slabLabel)
        .replaceAll('{timing}', timingLabel)
        .replaceAll('{monSat}', String(state.monSatDays))
        .replaceAll('{sun}', String(state.sundayDays))
        .replaceAll('{extra}', String(state.extraTrips30d))
        .replaceAll('{trips}', String(res.totalTrips30d))
        .replaceAll('{selected}', fmtInr(res.selectedCardTotalPaise, lang))
        .replaceAll('{perTrip}', fmtInr(res.costPerTripPaise, lang))
        .replaceAll('{savings}', fmtInr(res.savingsVsTokenPaise, lang))
        .replaceAll('{tokenTotal}', fmtInr(res.tokenTotalPaise, lang))
        .replaceAll('{peakTotal}', fmtInr(res.cardPeakTotalPaise, lang))
        .replaceAll('{offPeakTotal}', fmtInr(res.cardOffPeakTotalPaise, lang));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const slabLabel = slabLabelFor(state.distanceSlab, t);
      const timingLabel = timingLabelFor(state.timingProfile, t);
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.slabLabel }, { kind: 'text', value: slabLabel }, { kind: 'text', value: t.csvUnitSlab }],
        [{ kind: 'text', value: t.timingLabel }, { kind: 'text', value: timingLabel }, { kind: 'text', value: t.csvUnitTiming }],
        [{ kind: 'text', value: t.monSatDaysLabel }, { kind: 'validated-number', minor: BigInt(state.monSatDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.sundayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.sundayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.extraTripsLabel }, { kind: 'validated-number', minor: BigInt(state.extraTrips30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.kpiTripsLabel }, { kind: 'validated-number', minor: BigInt(res.totalTrips30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.optNameToken }, { kind: 'validated-number', minor: BigInt(res.tokenTotalPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr30d }],
        [{ kind: 'text', value: t.optNameCardPeak }, { kind: 'validated-number', minor: BigInt(res.cardPeakTotalPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr30d }],
        [{ kind: 'text', value: t.optNameCardOffPeak }, { kind: 'validated-number', minor: BigInt(res.cardOffPeakTotalPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr30d }],
        [{ kind: 'text', value: selectedOptionNameFor(state.timingProfile, t) }, { kind: 'validated-number', minor: BigInt(res.selectedCardTotalPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr30d }],
        [{ kind: 'text', value: t.kpiCardSavingsLabel }, { kind: 'validated-number', minor: BigInt(res.savingsVsTokenPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr30d }],
        [{ kind: 'text', value: t.kpiPerTripLabel }, { kind: 'validated-number', minor: BigInt(res.costPerTripPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInrTrip }],
        [{ kind: 'text', value: t.csvRowAnnualCost }, { kind: 'validated-number', minor: BigInt(res.annualSelectedCardPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr360d }],
        [{ kind: 'text', value: t.csvRowAnnualSavings }, { kind: 'validated-number', minor: BigInt(res.annualSavingsVsTokenPaise), digits: 2 }, { kind: 'text', value: t.csvUnitInr360d }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['monSatDays', 'sundayDays', 'extraTrips30d'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = dmrcCalcMod;
}
})();
