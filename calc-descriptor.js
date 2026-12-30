'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-delhi-metro",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "IN-DL",
    "taxYear": 2026,
    "effectiveFrom": "2025-08-25",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-06-30",
    "authority": "Delhi Metro Rail Corporation (DMRC)",
    "officialUrl": "https://www.delhimetrorail.com/",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Delhi Metro Rail Corporation (DMRC) revised fare structure effective 2025-08-25 (https://www.delhimetrorail.com/): Normal Days (Mon–Sat) distance slabs — 0–2 km ₹11, 2–5 km ₹21, 5–12 km ₹32, 12–21 km ₹43, 21–32 km ₹54, >32 km ₹64; Sundays & National Holidays distance slabs — 0–2 km ₹11, 2–5 km ₹11, 5–12 km ₹21, 12–21 km ₹32, 21–32 km ₹43, >32 km ₹54.",
      "DMRC Smart Card / NCMC discount rules (https://kiosk.delhimetrorail.com/national-common-mobility-card and 4th Fare Fixation Committee Report §8.3 https://backend.delhimetrorail.com/documents/1054/4th_FFC_Report_1411_Sk9JELP.pdf#page=74): standard 10% discount on every journey (Normal Days, Sundays, and National Holidays), plus an additional 10% discount for a total flat 20% discount (×80/100) when entering during off-peak hours (start of service–08:00, 12:00–17:00, and 21:00–closing) on Monday–Saturday excluding National Holidays. Off-peak discount does not stack on Sundays or National Holidays.",
      "DMRC Smart Card security deposit & Tourist Cards (https://www.delhimetrorail.com/): physical Smart Card carries a ₹50 refundable security deposit (virtual Smart Card via Delhi Metro Sarthi app requires no physical deposit); 1-Day Tourist Card ₹200 (₹150 travel + ₹50 refundable deposit) and 3-Day Tourist Card ₹500 (₹450 travel + ₹50 refundable deposit) offer unlimited travel excluding Airport Express Line."
    ],
    "exclusions": [
      "Covers all standard Delhi Metro (DMRC) lines under the 2025-08-25 distance-slab tariff. Excludes the Airport Express Line (Orange Line, separate fare structure), Rapid Metro Gurugram special interchanges if separately ticketed, Tourist Cards (1-Day ₹200 / 3-Day ₹500 incl. ₹50 refundable deposit), overstay/same-station exit penalties (₹10 within 20 min), and the ₹50 refundable physical Smart Card security deposit from recurring fare totals (shown separately as scenario-accurate payback trips)."
    ],
    "assumptions": [
      "All monetary amounts are computed in exact Indian paise (INR × 100, BigInt, moneyDigits = 2). Both the 10% Smart Card discount (×90/100) and the 20% off-peak discount (10% + 10%, ×80/100) yield exact 10-paise multiples across all 6 slabs with zero rounding loss. Each commute day counts as 2 one-way trips (return). Recurring 30-day trips use single-step HALF_UP rounding: round_half_up(monSatDays × 2 × 30 / 7) + extraTrips30d for Normal-day rides and round_half_up(sundayDays × 2 × 30 / 7) for Sunday/Holiday rides. Annual 360-day trips are rounded independently in a single step: round_half_up(monSatDays × 2 × 360 / 7) + extraTrips30d × 12 and round_half_up(sundayDays × 2 × 360 / 7). In Mixed (1 Peak + 1 Off-Peak) mode, floor(normalTrips / 2) trips receive the 20% off-peak discount and the remainder receive 10%."
    ]
  },
  "ruleSets": [
    {
      "id": "in-dmrc-2025-2026",
      "from": "2025-08-25",
      "toExclusive": "2027-07-01",
      "paramsRef": "dmrc2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "distanceSlab",
      "type": "enum",
      "options": [
        "km0_2",
        "km2_5",
        "km5_12",
        "km12_21",
        "km21_32",
        "km32_plus"
      ],
      "default": "km12_21",
      "privacy": "public",
      "required": true
    },
    {
      "id": "timingProfile",
      "type": "enum",
      "options": [
        "peak",
        "mixed",
        "offpeak"
      ],
      "default": "peak",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monSatDays",
      "type": "integer",
      "min": "0",
      "max": "6",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sundayDays",
      "type": "integer",
      "min": "0",
      "max": "1",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraTrips30d",
      "type": "integer",
      "min": "0",
      "max": "30",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "short-commute",
      "kind": "synthetic",
      "values": {
        "distanceSlab": "km2_5",
        "timingProfile": "peak",
        "monSatDays": "4",
        "sundayDays": "0",
        "extraTrips30d": "2"
      }
    },
    {
      "id": "daily-office",
      "kind": "synthetic",
      "values": {
        "distanceSlab": "km12_21",
        "timingProfile": "peak",
        "monSatDays": "5",
        "sundayDays": "0",
        "extraTrips30d": "2"
      }
    },
    {
      "id": "offpeak-student",
      "kind": "synthetic",
      "values": {
        "distanceSlab": "km5_12",
        "timingProfile": "offpeak",
        "monSatDays": "5",
        "sundayDays": "1",
        "extraTrips30d": "0"
      }
    },
    {
      "id": "long-corridor",
      "kind": "synthetic",
      "values": {
        "distanceSlab": "km32_plus",
        "timingProfile": "mixed",
        "monSatDays": "5",
        "sundayDays": "0",
        "extraTrips30d": "0"
      }
    }
  ],
  "params": {
    "dmrc2026": {
      "maxMonSatDays": "6",
      "maxSundayDays": "1",
      "maxExtraTrips": "30",
      "smartCardDepositPaise": "5000",
      "tourist1DayPaise": "20000",
      "tourist3DayPaise": "50000",
      "timingCodes": {
        "peak": {
          "code": "0"
        },
        "mixed": {
          "code": "1"
        },
        "offpeak": {
          "code": "2"
        }
      },
      "slabFares": {
        "km0_2": {
          "normalBasePaise": "1100",
          "sundayBasePaise": "1100"
        },
        "km2_5": {
          "normalBasePaise": "2100",
          "sundayBasePaise": "1100"
        },
        "km5_12": {
          "normalBasePaise": "3200",
          "sundayBasePaise": "2100"
        },
        "km12_21": {
          "normalBasePaise": "4300",
          "sundayBasePaise": "3200"
        },
        "km21_32": {
          "normalBasePaise": "5400",
          "sundayBasePaise": "4300"
        },
        "km32_plus": {
          "normalBasePaise": "6400",
          "sundayBasePaise": "5400"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedMonSatDays",
      "op": "round.clamp",
      "args": [
        "$in.monSatDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonSatDays",
      "errorField": "monSatDays"
    },
    {
      "id": "checkedSundayDays",
      "op": "round.clamp",
      "args": [
        "$in.sundayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSundayDays",
      "errorField": "sundayDays"
    },
    {
      "id": "checkedExtraTrips",
      "op": "round.clamp",
      "args": [
        "$in.extraTrips30d"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraTrips",
      "errorField": "extraTrips30d"
    },
    {
      "id": "normalBasePaise",
      "op": "lookup.exact",
      "args": [
        "$p.slabFares",
        "$in.distanceSlab"
      ],
      "field": "normalBasePaise"
    },
    {
      "id": "sundayBasePaise",
      "op": "lookup.exact",
      "args": [
        "$p.slabFares",
        "$in.distanceSlab"
      ],
      "field": "sundayBasePaise"
    },
    {
      "id": "normalCardPeakPaise",
      "op": "math.mulDivRound",
      "args": [
        "$n.normalBasePaise",
        {
          "int": "90"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "normalCardOffPeakPaise",
      "op": "math.mulDivRound",
      "args": [
        "$n.normalBasePaise",
        {
          "int": "80"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sundayCardPaise",
      "op": "math.mulDivRound",
      "args": [
        "$n.sundayBasePaise",
        {
          "int": "90"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "timingCode",
      "op": "lookup.exact",
      "args": [
        "$p.timingCodes",
        "$in.timingProfile"
      ],
      "field": "code"
    },
    {
      "id": "isPeakProfile",
      "op": "logic.eq",
      "args": [
        "$n.timingCode",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isMixedProfile",
      "op": "logic.eq",
      "args": [
        "$n.timingCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "weeklyCommuteDays",
      "op": "math.add",
      "args": [
        "$n.checkedMonSatDays",
        "$n.checkedSundayDays"
      ]
    },
    {
      "id": "monSatWeeklyTrips",
      "op": "math.mul",
      "args": [
        "$n.checkedMonSatDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "monSatTrips30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.monSatWeeklyTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "normalTrips30d",
      "op": "math.add",
      "args": [
        "$n.monSatTrips30d",
        "$n.checkedExtraTrips"
      ]
    },
    {
      "id": "sundayWeeklyTrips",
      "op": "math.mul",
      "args": [
        "$n.checkedSundayDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "sundayTrips30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.sundayWeeklyTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTrips30d",
      "op": "math.add",
      "args": [
        "$n.normalTrips30d",
        "$n.sundayTrips30d"
      ]
    },
    {
      "id": "mixedOffPeakTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.normalTrips30d",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mixedOrFullOffPeakTrips",
      "op": "logic.if",
      "args": [
        "$n.isMixedProfile",
        "$n.mixedOffPeakTrips",
        "$n.normalTrips30d"
      ]
    },
    {
      "id": "offPeakTrips30d",
      "op": "logic.if",
      "args": [
        "$n.isPeakProfile",
        {
          "int": "0"
        },
        "$n.mixedOrFullOffPeakTrips"
      ]
    },
    {
      "id": "peakNormalTrips30d",
      "op": "math.sub",
      "args": [
        "$n.normalTrips30d",
        "$n.offPeakTrips30d"
      ]
    },
    {
      "id": "tokenNormalPaise",
      "op": "math.mul",
      "args": [
        "$n.normalTrips30d",
        "$n.normalBasePaise"
      ]
    },
    {
      "id": "tokenSundayPaise",
      "op": "math.mul",
      "args": [
        "$n.sundayTrips30d",
        "$n.sundayBasePaise"
      ]
    },
    {
      "id": "tokenTotalPaise",
      "op": "math.add",
      "args": [
        "$n.tokenNormalPaise",
        "$n.tokenSundayPaise"
      ]
    },
    {
      "id": "cardPeakNormalPaise",
      "op": "math.mul",
      "args": [
        "$n.normalTrips30d",
        "$n.normalCardPeakPaise"
      ]
    },
    {
      "id": "cardSundayTotalPaise",
      "op": "math.mul",
      "args": [
        "$n.sundayTrips30d",
        "$n.sundayCardPaise"
      ]
    },
    {
      "id": "cardPeakTotalPaise",
      "op": "math.add",
      "args": [
        "$n.cardPeakNormalPaise",
        "$n.cardSundayTotalPaise"
      ]
    },
    {
      "id": "cardOffPeakNormalPaise",
      "op": "math.mul",
      "args": [
        "$n.normalTrips30d",
        "$n.normalCardOffPeakPaise"
      ]
    },
    {
      "id": "cardOffPeakTotalPaise",
      "op": "math.add",
      "args": [
        "$n.cardOffPeakNormalPaise",
        "$n.cardSundayTotalPaise"
      ]
    },
    {
      "id": "selectedPeakLegPaise",
      "op": "math.mul",
      "args": [
        "$n.peakNormalTrips30d",
        "$n.normalCardPeakPaise"
      ]
    },
    {
      "id": "selectedOffPeakLegPaise",
      "op": "math.mul",
      "args": [
        "$n.offPeakTrips30d",
        "$n.normalCardOffPeakPaise"
      ]
    },
    {
      "id": "selectedNormalTotalPaise",
      "op": "math.add",
      "args": [
        "$n.selectedPeakLegPaise",
        "$n.selectedOffPeakLegPaise"
      ]
    },
    {
      "id": "selectedCardTotalPaise",
      "op": "math.add",
      "args": [
        "$n.selectedNormalTotalPaise",
        "$n.cardSundayTotalPaise"
      ]
    },
    {
      "id": "savingsVsTokenPaise",
      "op": "math.sub",
      "args": [
        "$n.tokenTotalPaise",
        "$n.selectedCardTotalPaise"
      ]
    },
    {
      "id": "offPeakBonusEarnedPaise",
      "op": "math.sub",
      "args": [
        "$n.cardPeakTotalPaise",
        "$n.selectedCardTotalPaise"
      ]
    },
    {
      "id": "offPeakUpsidePaise",
      "op": "math.sub",
      "args": [
        "$n.selectedCardTotalPaise",
        "$n.cardOffPeakTotalPaise"
      ]
    },
    {
      "id": "minCardPaise",
      "op": "math.min",
      "args": [
        "$n.cardPeakTotalPaise",
        "$n.cardOffPeakTotalPaise"
      ]
    },
    {
      "id": "bestCostPaise",
      "op": "math.min",
      "args": [
        "$n.tokenTotalPaise",
        "$n.minCardPaise"
      ]
    },
    {
      "id": "tokenIsBest",
      "op": "logic.eq",
      "args": [
        "$n.tokenTotalPaise",
        "$n.bestCostPaise"
      ]
    },
    {
      "id": "peakIsBest",
      "op": "logic.eq",
      "args": [
        "$n.cardPeakTotalPaise",
        "$n.bestCostPaise"
      ]
    },
    {
      "id": "codePeakOrOffPeak",
      "op": "logic.if",
      "args": [
        "$n.peakIsBest",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.tokenIsBest",
        {
          "int": "0"
        },
        "$n.codePeakOrOffPeak"
      ]
    },
    {
      "id": "isZeroTrips",
      "op": "logic.eq",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeDivTrips",
      "op": "math.max",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawCostPerTripPaise",
      "op": "math.mulDivRound",
      "args": [
        "$n.selectedCardTotalPaise",
        {
          "int": "1"
        },
        "$n.safeDivTrips"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "costPerTripPaise",
      "op": "logic.if",
      "args": [
        "$n.isZeroTrips",
        {
          "int": "0"
        },
        "$n.rawCostPerTripPaise"
      ]
    },
    {
      "id": "monSatTrips360d",
      "op": "math.mulDivRound",
      "args": [
        "$n.monSatWeeklyTrips",
        {
          "int": "360"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "extraTrips360d",
      "op": "math.mul",
      "args": [
        "$n.checkedExtraTrips",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "normalTrips360d",
      "op": "math.add",
      "args": [
        "$n.monSatTrips360d",
        "$n.extraTrips360d"
      ]
    },
    {
      "id": "sundayTrips360d",
      "op": "math.mulDivRound",
      "args": [
        "$n.sundayWeeklyTrips",
        {
          "int": "360"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mixedOffPeakTrips360d",
      "op": "math.mulDivRound",
      "args": [
        "$n.normalTrips360d",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mixedOrFullOffPeakTrips360d",
      "op": "logic.if",
      "args": [
        "$n.isMixedProfile",
        "$n.mixedOffPeakTrips360d",
        "$n.normalTrips360d"
      ]
    },
    {
      "id": "offPeakTrips360d",
      "op": "logic.if",
      "args": [
        "$n.isPeakProfile",
        {
          "int": "0"
        },
        "$n.mixedOrFullOffPeakTrips360d"
      ]
    },
    {
      "id": "peakNormalTrips360d",
      "op": "math.sub",
      "args": [
        "$n.normalTrips360d",
        "$n.offPeakTrips360d"
      ]
    },
    {
      "id": "annualTokenNormalPaise",
      "op": "math.mul",
      "args": [
        "$n.normalTrips360d",
        "$n.normalBasePaise"
      ]
    },
    {
      "id": "annualTokenSundayPaise",
      "op": "math.mul",
      "args": [
        "$n.sundayTrips360d",
        "$n.sundayBasePaise"
      ]
    },
    {
      "id": "annualTokenPaise",
      "op": "math.add",
      "args": [
        "$n.annualTokenNormalPaise",
        "$n.annualTokenSundayPaise"
      ]
    },
    {
      "id": "annualSelectedPeakLegPaise",
      "op": "math.mul",
      "args": [
        "$n.peakNormalTrips360d",
        "$n.normalCardPeakPaise"
      ]
    },
    {
      "id": "annualSelectedOffPeakLegPaise",
      "op": "math.mul",
      "args": [
        "$n.offPeakTrips360d",
        "$n.normalCardOffPeakPaise"
      ]
    },
    {
      "id": "annualSelectedNormalPaise",
      "op": "math.add",
      "args": [
        "$n.annualSelectedPeakLegPaise",
        "$n.annualSelectedOffPeakLegPaise"
      ]
    },
    {
      "id": "annualCardSundayPaise",
      "op": "math.mul",
      "args": [
        "$n.sundayTrips360d",
        "$n.sundayCardPaise"
      ]
    },
    {
      "id": "annualSelectedCardPaise",
      "op": "math.add",
      "args": [
        "$n.annualSelectedNormalPaise",
        "$n.annualCardSundayPaise"
      ]
    },
    {
      "id": "annualSavingsVsTokenPaise",
      "op": "math.sub",
      "args": [
        "$n.annualTokenPaise",
        "$n.annualSelectedCardPaise"
      ]
    },
    {
      "id": "unitPeakDiscountPaise",
      "op": "math.sub",
      "args": [
        "$n.normalBasePaise",
        "$n.normalCardPeakPaise"
      ]
    },
    {
      "id": "unitOffPeakDiscountPaise",
      "op": "math.sub",
      "args": [
        "$n.normalBasePaise",
        "$n.normalCardOffPeakPaise"
      ]
    },
    {
      "id": "unitMixedDiscountPaise",
      "op": "math.mulDivRound",
      "args": [
        "$n.normalBasePaise",
        {
          "int": "15"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unitMixedOrOffPeakDiscountPaise",
      "op": "logic.if",
      "args": [
        "$n.isMixedProfile",
        "$n.unitMixedDiscountPaise",
        "$n.unitOffPeakDiscountPaise"
      ]
    },
    {
      "id": "unitFallbackDiscountPaise",
      "op": "logic.if",
      "args": [
        "$n.isPeakProfile",
        "$n.unitPeakDiscountPaise",
        "$n.unitMixedOrOffPeakDiscountPaise"
      ]
    },
    {
      "id": "hasPositiveSavings",
      "op": "logic.gt",
      "args": [
        "$n.savingsVsTokenPaise",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeSavingsDenomPaise",
      "op": "math.max",
      "args": [
        "$n.savingsVsTokenPaise",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "scenarioPaybackTrips",
      "op": "math.mulDivRound",
      "args": [
        "$p.smartCardDepositPaise",
        "$n.totalTrips30d",
        "$n.safeSavingsDenomPaise"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "fallbackPaybackTrips",
      "op": "math.mulDivRound",
      "args": [
        "$p.smartCardDepositPaise",
        {
          "int": "1"
        },
        "$n.unitFallbackDiscountPaise"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "depositPaybackTrips",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveSavings",
        "$n.scenarioPaybackTrips",
        "$n.fallbackPaybackTrips"
      ]
    }
  ],
  "outputs": [
    {
      "id": "normalBasePaise",
      "ref": "$n.normalBasePaise",
      "type": "money"
    },
    {
      "id": "sundayBasePaise",
      "ref": "$n.sundayBasePaise",
      "type": "money"
    },
    {
      "id": "normalCardPeakPaise",
      "ref": "$n.normalCardPeakPaise",
      "type": "money"
    },
    {
      "id": "normalCardOffPeakPaise",
      "ref": "$n.normalCardOffPeakPaise",
      "type": "money"
    },
    {
      "id": "sundayCardPaise",
      "ref": "$n.sundayCardPaise",
      "type": "money"
    },
    {
      "id": "weeklyCommuteDays",
      "ref": "$n.weeklyCommuteDays",
      "type": "integer"
    },
    {
      "id": "monSatTrips30d",
      "ref": "$n.monSatTrips30d",
      "type": "integer"
    },
    {
      "id": "normalTrips30d",
      "ref": "$n.normalTrips30d",
      "type": "integer"
    },
    {
      "id": "sundayTrips30d",
      "ref": "$n.sundayTrips30d",
      "type": "integer"
    },
    {
      "id": "totalTrips30d",
      "ref": "$n.totalTrips30d",
      "type": "integer"
    },
    {
      "id": "offPeakTrips30d",
      "ref": "$n.offPeakTrips30d",
      "type": "integer"
    },
    {
      "id": "peakNormalTrips30d",
      "ref": "$n.peakNormalTrips30d",
      "type": "integer"
    },
    {
      "id": "tokenTotalPaise",
      "ref": "$n.tokenTotalPaise",
      "type": "money"
    },
    {
      "id": "cardPeakTotalPaise",
      "ref": "$n.cardPeakTotalPaise",
      "type": "money"
    },
    {
      "id": "cardOffPeakTotalPaise",
      "ref": "$n.cardOffPeakTotalPaise",
      "type": "money"
    },
    {
      "id": "selectedCardTotalPaise",
      "ref": "$n.selectedCardTotalPaise",
      "type": "money"
    },
    {
      "id": "savingsVsTokenPaise",
      "ref": "$n.savingsVsTokenPaise",
      "type": "money"
    },
    {
      "id": "offPeakBonusEarnedPaise",
      "ref": "$n.offPeakBonusEarnedPaise",
      "type": "money"
    },
    {
      "id": "offPeakUpsidePaise",
      "ref": "$n.offPeakUpsidePaise",
      "type": "money"
    },
    {
      "id": "bestCostPaise",
      "ref": "$n.bestCostPaise",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "costPerTripPaise",
      "ref": "$n.costPerTripPaise",
      "type": "money"
    },
    {
      "id": "annualSelectedCardPaise",
      "ref": "$n.annualSelectedCardPaise",
      "type": "money"
    },
    {
      "id": "annualSavingsVsTokenPaise",
      "ref": "$n.annualSavingsVsTokenPaise",
      "type": "money"
    },
    {
      "id": "depositPaybackTrips",
      "ref": "$n.depositPaybackTrips",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "selectedCardTotalPaise",
          "savingsVsTokenPaise",
          "costPerTripPaise",
          "offPeakUpsidePaise"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IN-DMRC-01-DAILY-OFFICE-PEAK",
      "IN-DMRC-02-SHORT-COMMUTE-PEAK",
      "IN-DMRC-03-OFFPEAK-STUDENT-WITH-SUNDAY",
      "IN-DMRC-04-LONG-CORRIDOR-MIXED",
      "IN-DMRC-05-SLAB-0-2KM-OFFPEAK",
      "IN-DMRC-06-SLAB-21-32KM-OFFPEAK",
      "IN-DMRC-07-SUNDAY-ONLY-NO-OFFPEAK-STACK",
      "IN-DMRC-08-SUNDAY-ONLY-KM2_5-REDUCED-SLAB",
      "IN-DMRC-09-ZERO-TRIPS-BOUNDARY",
      "IN-DMRC-10-SINGLE-TRIP-FLAT-20PCT-VERIFY",
      "IN-DMRC-11-MIXED-ODD-1TRIP-FLOOR-BOUNDARY",
      "IN-DMRC-12-MIXED-EVEN-2TRIPS-EXACT-SPLIT",
      "IN-DMRC-13-MAX-BOUNDARY-7DAYS-30EXTRA",
      "IN-DMRC-14-SIX-MON-SAT-NO-SUNDAY",
      "IN-DMRC-15-HYBRID-3DAYS-MIXED-SUNDAY",
      "IN-DMRC-16-KM0_2-MON-SAT-PLUS-SUNDAY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
