# Study in China & Beyond — Vue.js app

Cute, lightweight Vue 3 + Vite app. Hosted on Vercel.

## What it offers
- Study in **China (main focus)**, Malaysia, Singapore, UAE and India — Bachelor to PhD
- **China:** featured — live programmes, scholarships and fully funded options (incl. CSC Type B)
- **Malaysia:** Foundation, Diploma, Bachelor, Masters and PhD levels
- **Singapore / UAE:** Coming Soon
- **India:** contact form — "Let us know your interested programmes", sent to applydash@gmail.com
- **Intakes in China:** March & September
- Streams: Medical, Engineering, Business, Science, Arts & Media and more
- Programmes are grouped **by region** (Shanghai, Nanjing, Hangzhou, Wuhan, Xi'an … 26 regions) — **no university names are shown**, as requested
- Hero search: search by subject (e.g. MBBS, Computer Science), region, degree, stream, intake, scholarship-only

## Data source
- `src/data/programs.json` — parsed from `BRE_Programs_2026_0_aqri.xlsx` (BRE Selected Programs, 111 rows → 26 regions, 72 region × degree groups, 500+ subjects). Regenerate with `tools/parse.py` if the sheet changes.
- Other countries have no programmes in the sheet yet, so they show as “New offers coming soon” — no fees or universities invented for them.

## What the app includes (Phases 1 & 2)
- **App touch:** installable PWA (`public/manifest.webmanifest`), bottom tab bar (Explore / Match / Saved / My Journey / Chat), stories row, dark mode (persisted, respects system setting), Discover swipe deck (swipe or buttons, saves reuse the `shortlist` localStorage key)
- **Instant answers:** Scholarship & Eligibility Matcher (`src/components/Matcher.vue`, top 5 from the sheet with reasons + mailto to applydash@gmail.com), Cost Calculator (`src/components/CostCalculator.vue`, CNY → BDT at an editable rate, default ৳18.7, checked 1 Dec 2026 via Wise), intake countdown to 1 March / 1 September, compare up to 3 programmes side by side
- **One-stop student services** (`src/components/Services.vue`): Accommodation & Hostels (with verified links to Booking.com, Agoda, Airbnb homepages), Airport Pickup, SIM/Banking/Money, Health Insurance, Visa Help, City Life & Part-time Guidance — each with "Ask about this" (opens the chatbot) and an email to applydash@gmail.com
- **My Journey (simple version):** saved programmes, document checklist (localStorage), application tracker Enquiry → Documents → Offer → Visa → Fly

## Enquiries & chatbot
- Floating **Apply Assistant** chatbot (bottom-right, `src/components/Chatbot.vue`) collects: name, WhatsApp, email, country, degree, subject/stream, intake — then guides the visitor through applying and prepares an email to **applydash@gmail.com** (via `mailto:`, so nothing is sent automatically — the visitor taps Send in their own email app).
- The enquiry form at the bottom of the page does the same, also to **applydash@gmail.com**.

## Phases 3 & 4 — My Journey & automation
- **My Journey** (`#journey`): greeting by name (from the visitor profile saved on their device), What's new feed (Malaysia levels, Singapore/UAE notify-me, CSC, next-intake countdown), saved programmes with "Enquire about all saved", document checklist with a progress bar (plus programme-specific items only where the sheet notes ask for them), application tracker with dates (Enquiry marked done only after a mailto link is clicked; Documents when the checklist is complete; Offer/Visa/Fly marked by the visitor), example student stories (clearly labelled as examples), honest counters from the app's own data (26 regions, 72 groups, subjects), and refer-a-friend share.
- **Automation**: chatbot remembers the visitor (name, matcher answers, saved programmes), skips questions the matcher already answered, answers tuition questions from saved programmes using sheet data only, and all enquiries (form, chatbot, matcher, saved list, services, India form) use one consistent structured format via `src/utils/enquiry.js` — Name, WhatsApp, Email, Country, Level, Subject, Intake, Programmes, Checklist status, Service. Deadline reminders appear in My Journey when the next intake is within 90 days. After an enquiry is sent, a follow-up card offers a copy-only WhatsApp draft (no phone number is held, so there is no wa.me link) and the next missing document. Nothing is ever sent automatically; there is no backend and no CRM/leads view.

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Deploy (Vercel)
- Framework: Vite. Build command: `npm run build`. Output: `dist`.
- `vercel.json` sets the framework to Vite.

## Updating other countries (Malaysia / Singapore / UAE / India)
When a new offer arrives, either:
1. Add its programmes to `src/data/programs.json` (same shape as China, with `country` changed), and update `src/App.vue` `otherCountries` / `countries` notes — then redeploy, or
2. Tell Muse the new sheet / offer and ask it to update the app and redeploy.
