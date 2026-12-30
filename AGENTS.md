# `in-delhi-metro` Agent Guide

- `(A)`-class India regional calculator (`data-region="IN"`, `IN-DL`, `Asia/Kolkata`, `INR` exact paise `moneyDigits: 2`, UI `[hi, en]`).
- Single source of truth: `tools/calculator-kit/descriptor.json` → `calc-descriptor.js` → `calc.js` → `app.js`.
- Never duplicate tariff math in `app.js` or `calc.js`. All calculations run through `CalculatorKit.createCalculatorEngine(DESCRIPTOR)` in exact `BigInt` paise.
- Official DMRC fare revision effective `2025-08-25` (`delhimetrorail.com`):
  - Normal Day (Mon–Sat): ₹11 / ₹21 / ₹32 / ₹43 / ₹54 / ₹64
  - Sunday & National Holidays: ₹11 / ₹11 / ₹21 / ₹32 / ₹43 / ₹54
  - Smart Card: 10% base discount on every journey; additional 10% off-peak discount = flat 20% off (`× 80 / 100`, per DMRC NCMC page & 4th FFC Report §8.3) on Mon–Sat off-peak entries (`<08:00`, `12:00–17:00`, `≥21:00`); NOT stacked on Sundays/National Holidays.
- Before any edits, acquire project lock via `webapp-kit/tools/lock.mjs` and read `docs/HANDOFF.md` + `docs/KNOWLEDGE.md`.
