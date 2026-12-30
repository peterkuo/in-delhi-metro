# `in-delhi-metro` Handoff

- **Version**: `v001 · Beta`
- **Status**: Codex Round-2 audited (`96/100 PASS: 0 P0 / 0 P1`, 16/16 Oracles), committed locally on `main`, registered in Local `catalog.mjs`, and unlocked for standing GH Publisher (`GH 發布員`).
- **Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v001"`).
- **Jurisdiction & Law Meta**: `IN` / `IN-DL` (`Asia/Kolkata`), `INR` (`moneyDigits: 2`), `effectiveFrom: 2025-08-25`, `reviewDue: 2027-06-30`, authority: Delhi Metro Rail Corporation (DMRC, https://www.delhimetrorail.com/).
- **Core Features**:
  - All 6 official DMRC 25 Aug 2025 distance slabs (`0–2 km` to `>32 km`) for Normal Days (Mon–Sat) and Sundays/National Holidays.
  - Exact `BigInt` paise computation of DMRC flat 20% (10%+10%, `×80/100`) off-peak discount vs 10% peak discount vs Single Token/QR, independent single-step 30-day & 360-day trip rounding, scenario-accurate ₹50 deposit payback trips, and Sunday-only tie handling.
  - 4 Delhi commuter presets (`Short Hop`, `Daily Office`, `Off-Peak Student + Sun`, `Noida/Gurugram >32 km`), strict integer inputs (`monSatDays 0..6`, `sundayDays 0..1`, `extraTrips30d 0..30`), default-deny Share with opt-in `#`-scenario hash, localized CSV export (`[hi, en]`), clean A4 print, and self-contained `offline.html`.
- **Verification**:
  - `upgrade-fleet.mjs --apps in-delhi-metro --rebuild-offline --verify --smoke`: PASS (`upgraded: true`, `offlineRebuilt: true`, `verified: true`, 16 Oracles + 8 R230 probes)
  - `node --test tools/verify.mjs`: 22/22 PASS
  - `test-profile.mjs . --require-confirmed`: PASS (`R219 planned v001 general`, 適用 9, 主力 9)
  - `stability-lint.mjs . --strict`: PASS (0 error, 0 warn)
  - `stability-smoke.mjs .`: PASS (8/8 gates)
  - Visual Chrome CDP screenshots verified (desktop `1280×800` 1-screen, mobile `390×844` 0px overflow / 44px header, A4 print 1-page, `file://offline.html?lang=hi` 1-screen).
