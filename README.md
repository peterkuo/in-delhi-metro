# Delhi Metro Fare & Smart Card 10%+10% Off-Peak Calculator (`in-delhi-metro`)

India `(A)`-class regional calculator (`data-region="IN"`, `IN-DL`, `Asia/Kolkata`, `INR` exact paise `BigInt`, UI languages `[hi, en]`).

Compares **Delhi Metro Rail Corporation (DMRC)** revised fares effective **2025-08-25** across all 6 official distance slabs (`0–2 km` to `>32 km`) for:
- **Single Token / QR Ticket** (Normal Day Mon–Sat ₹11–₹64; Sunday & National Holidays ₹11–₹54)
- **Smart Card / NCMC Peak** (standard **10% discount** on every journey, including Sundays & National Holidays)
- **Smart Card / NCMC Off-Peak** (**10% + 10% = flat 20% discount**, `× 80 / 100`, giving exact 10-paise multiples `₹8.80 / ₹16.80 / ₹25.60 / ₹34.40 / ₹43.20 / ₹51.20` on Mon–Sat entries before 08:00, 12:00–17:00, and 21:00–closing per DMRC NCMC page & 4th FFC Report §8.3; does not stack on Sundays/National Holidays)

## Official Sources & Scope
- **Authority**: Delhi Metro Rail Corporation (DMRC) — https://www.delhimetrorail.com/
- **Effective Date**: `2025-08-25` (`in-dmrc-2025-2026`, `reviewDue: 2027-06-30`)
- **Exclusions**: Airport Express Line (Orange Line, separate tariff), Tourist Cards (1-Day ₹200 / 3-Day ₹500 incl. ₹50 refundable deposit), physical Smart Card ₹50 refundable security deposit (shown separately as payback trips), and same-station exit/overstay penalties.
- **Privacy**: 100% local in-browser calculation, default-deny Share (`privacy.share: "none"`), optional public page-view count via GoatCounter on GitHub Pages only (disabled in `offline.html`).

## Local Verification
```powershell
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/upgrade-fleet.mjs --apps in-delhi-metro --rebuild-offline --verify --smoke
```
