# 13 — Development Roadmap

**Update 24 Dec 2026 (founder decision):** build the **website first** and move **document verification later**. The mobile app and verification move to *Phase 1.5*, right after the website MVP. The backend API is built for all clients from day one, so the mobile app later reuses everything.

**Update 24 Dec 2026 (second founder decision):** after M0, finish **all website screens with sample data first** (stages F1–F4), then build the backend (M1–M7) and connect the screens to real data. No Docker for now: when the database is needed, a free online PostgreSQL with PostGIS also works.

## 1. Phases at a glance

| Phase | Goal | Headline features | Rough timing* |
|---|---|---|---|
| **MVP (Phase 1): Website** | A free FTL marketplace for All India on a mobile-friendly website | Phone OTP accounts · customer, agency, independent driver · vehicles & drivers · truck posts · regular routes + bulk publish · rate cards · load posts · **smart matching** · indicative prices · enquiries, chat, quotes · bookings, LR, POD · reports & safety tools · admin panel · SEO route pages · WhatsApp & email notifications | ~4 months |
| **Phase 1.5** | Trust + mobile | **Document upload & verification** (GST, DL, RC) with badges and expiry reminders · admin verification queue · **mobile app** (React Native / Expo, Android first) with the same features · push notifications | +2–3 months |
| **Phase 2** | Grow supply, start revenue | Hindi + Gujarati · **PTL shared capacity** · paid plans, lead credits, featured listings (Razorpay) · masked calling · live tracking · WhatsApp bot · GST invoices for agencies · favourites, branches, customer book · e-way bill validation | +3–4 months |
| **Phase 3** | Transaction layer | Online freight payments & commission (after CA review) · e-way bill generation · ULIP integrations (VAHAN, SARATHI, FASTag) · lane price intelligence · learning-to-rank · parcel via partners · insurance & finance partners · enterprise API | +6 months |

\*Estimates assume each milestone is reviewed within 1–2 days. We re-plan after every milestone.

## 2. MVP milestones (website)

| # | Milestone | What gets built | Done when | Est. |
|---|---|---|---|---|
| **M0** | Setup & design | Monorepo (npm workspaces + Turborepo) · design tokens (simple blue theme) · UI components · shared utils with tests · **main website pages designed with sample data** · Docker file for the local database (used from M1) | You approve the look and feel; `npm run dev` opens the website on your PC | 1 wk |
| **F1** | Transporter tools (sample data) | My truck posts + post detail · find loads ("on my way home") · regular routes list & edit · rate cards + CSV import/export · my trucks · drivers · team & invites · business profile · simple reports | Every "Soon" item in the agency/driver menu opens a working screen | 1 wk |
| **F2** | Customer & booking screens (sample data) | My loads · bookings list · load & route detail · reviews · saved searches · assign truck & driver · LR print · POD upload · e-way bill · cancel · dispute · write review · report · notifications · settings · refer · driver trip screen · empty/error/loading states | A full booking can be clicked through end to end | 1 wk |
| **F3** | Public pages (sample data) | For transporters · for drivers · SEO route & city pages · help & FAQ · contact · legal page drafts · invite accept · privacy consent | Every link in the header and footer opens a page | 1 wk |
| **F4** | Admin panel (sample data) | Separate admin site: login, KPI dashboard, users & organisations, listing moderation, reports & blocklist, bookings & disputes, master data, pricing settings, staff & roles, audit log | Admin can click through daily operations | 1 wk |
| **M1** | Backend & accounts | NestJS API · PostgreSQL + PostGIS + Redis (free online database, or Docker) · Prisma migrations (incl. PostGIS triggers & constraints) · phone OTP login (OTP shown in terminal during development) · onboarding for 3 account types · org profile · team invites & roles · sessions · consent records · admin login with 2FA | You can sign up as each type and log in | 2 wk |
| **M2** | Locations & fleet | All-India places & pincodes import + city search · vehicle types · vehicles (owned & attached) · drivers | An agency adds trucks and drivers | 1–2 wk |
| **M3** | Supply listings | Quick "Post truck" (< 60 s) · regular routes with via cities & schedules · **bulk route publisher** + CSV · rate cards + CSV · road-path service (cached) · expiry & "Still available?" checks · public truck pages & carrier profiles | A driver posts Delhi → Rajkot; an agency publishes 10 routes in one go | 2–3 wk |
| **M4** | Demand & smart matching | Load posts · search trucks & loads · **matching engine** (direct, on-route, extension, any-destination, regular routes) · scoring · indicative pricing · list + map views · saved alerts · email/in-app match alerts · golden test set | Rajkot → Dehradun search shows the Rajkot → Delhi truck as "+250 km extension" | 3 wk |
| **M5** | Connect & book | Contact reveal with daily limits & safety tip · enquiries (several transporters at once) · **real-time chat** · quotes & comparison · bookings lifecycle · direct booking entry · LR PDF · POD photo · e-way bill number · cancellations · reviews · basic disputes | Full flow: search → enquiry → quote → booking → delivered → review | 3 wk |
| **M6** | Admin & safety | Reports · fraud rules · blocklist · suspend/ban · review moderation · KPI dashboard & route analytics · listing moderation · CMS & FAQs · settings & feature flags · audit log · support lookup | Admin can run daily operations | 2 wk |
| **M7** | Growth & launch | SEO route & city pages + sitemaps · WhatsApp notifications & share images · referrals · assisted onboarding & bulk import · installable website (PWA) · performance & security review · load test · monitoring · production on AWS Mumbai · legal pages | Public launch | 2–3 wk |

**MVP total: roughly 19–22 weeks.** F1–F4 add about 4 weeks up front but shorten M2–M7, because the screens already exist and only need connecting.

## 3. How we work together

```mermaid
flowchart LR
  A[I share the milestone plan] --> B{You: yes / changes}
  B -- changes --> A
  B -- yes --> C[I build: code + tests]
  C --> D[I run it and show you]
  D --> E[You try it in your browser]
  E --> F{OK?}
  F -- fixes --> C
  F -- yes --> G[Commit + short note<br/>→ next milestone]
```

- No milestone starts without your "yes".
- Scope changes go into these docs first, so the blueprint stays the single source of truth.
- Each milestone is built on its own Git branch and merged when you approve it.

## 4. What you need to arrange (and when)

| When | Item | Why | Notes |
|---|---|---|---|
| **Before M1** | A **database**: free online PostgreSQL with PostGIS (e.g. Neon or Supabase) *or* Docker Desktop | Stores real accounts and posts | Docker needs Intel virtualization switched on in BIOS (it is off on the current PC) |
| **Before M1** | **GitHub** account + private repository | Backup and history of the code | |
| **Soon** | **Brand name + domain** | Website name, SEO pages, SMS sender ID | Check trademark availability |
| **Soon (long lead time)** | **Registered business** with PAN/GST | Needed for SMS DLT, WhatsApp Business, Razorpay, Play Store | Start now |
| M1–M2 | **SMS provider + TRAI DLT registration** | Real OTP SMS | 1–3 weeks approval; we use terminal OTPs until then |
| M2 | **AWS account** (Mumbai), MFA on root | Storage and later hosting | Set billing alerts |
| M3 | **Google Cloud** project + Maps Platform key | Road paths and maps | Set budget caps & alerts |
| M7 | **Meta Business verification** + WhatsApp number + templates | WhatsApp notifications | 1–2 weeks |
| M7 | **Lawyer review**: terms, privacy policy, grievance officer | Legal compliance | |
| M7 | **People** for support (Hindi-speaking) and field onboarding | Operations & growth | |
| Phase 1.5 | Firebase (push), verification API provider, Google Play Console (organisation account, D-U-N-S number), Apple Developer (optional) | Mobile app & verification | |

## 5. Launch checklist (end of M7)

- [ ] 150+ agencies and 300+ independent drivers onboarded on ~10 seed corridors
- [ ] Every seed corridor has ≥ 10 active listings
- [ ] Pricing parameters set for all vehicle types
- [ ] Route pages published for top 500 routes; sitemap submitted to Google
- [ ] DLT SMS templates live; WhatsApp templates approved
- [ ] Terms, privacy policy, grievance officer page published
- [ ] Support team trained on the admin panel
- [ ] Load test passed (search p95 < 500 ms)
- [ ] Security review done; no open high/critical issues
- [ ] Backup restore tested
- [ ] Monitoring & alerts working

## 6. Phase 1.5 backlog

1. Document upload (RC, DL, GST, insurance, permit, fitness, PUC) with secure storage.
2. Verification (manual queue first, then API provider) and badges.
3. Document expiry reminders.
4. Mobile app (Android first, then iOS) with the same features, plus agency-driver trip mode and push notifications.

## 7. Phase 2 and Phase 3 backlog

**Phase 2:** Hindi, then Gujarati · paid plans, lead credits, featured listings · PTL shared capacity · masked calling · live tracking · WhatsApp bot · agency invoices, branches, customer book · favourites · e-way bill validation.

**Phase 3:** online freight payments & commission · e-way bill generation · ULIP (VAHAN, SARATHI, FASTag tracking) · lane price intelligence · learning-to-rank · parcel partners · insurance & finance partners · enterprise API · more languages & voice.

## 8. Metrics we watch every week after launch

Successful connections (north star) · new agencies/drivers/customers · active listings & freshness · zero-result searches by route · search → contact → enquiry → quote → booking funnel · response rate & time · fraud reports per 1,000 contacts · week-4 retention · cost per active user.
