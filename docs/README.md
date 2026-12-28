# Transport Exchange: Product Blueprint

**Working name** (final brand to be decided) · Version 0.2 · 24 Dec 2026 · **Status: approved 24 Dec 2026 (v0.2: website first, verification later). M0 and F1 (transporter tools) done; F2 (customer & booking screens), F3 (public pages) and F4 (admin panel) built with sample data, in review.**

India's online transport exchange: customers find trucks, transport agencies publish fleets, routes and rates, and independent drivers find return loads. Smart route matching links them all.

## Decisions locked with the founder

| Topic | Decision |
|---|---|
| Money | Free at launch; paid plans built but switched off |
| Area | All India (marketing focused on ~10 seed corridors) |
| Accounts | Customer · Transport Agency (manages its trucks & drivers) · Independent Driver · Admin · Super Admin |
| Platforms | **Website first** (Next.js, mobile-friendly); mobile app (React Native / Expo) in Phase 1.5; admin panel (Next.js) |
| Verification | Document upload & GST/DL/RC verification moved to Phase 1.5 |
| Backend | NestJS · PostgreSQL + PostGIS · Prisma · Redis · BullMQ · Socket.IO · AWS Mumbai |
| Language | English first; Hindi/Gujarati early in Phase 2 |
| Load types | FTL (MVP) → PTL (Phase 2) → Parcel (Phase 3 / partner) |
| Build team | Founder + Claude, milestone by milestone |

## Documents

| # | Document | What's inside |
|---|---|---|
| 01 | [Product Requirements (PRD)](01-prd.md) | Vision, metrics, challenged assumptions, **complete feature list with phases**, non-functional requirements, missing features, business risks, glossary |
| 02 | [Business Workflows](02-business-workflows.md) | Onboarding, posting, search, quotes, booking lifecycle, verification, freshness, trust & safety, disputes |
| 03 | [User Journeys](03-user-journeys.md) | Personas and journey maps for customer, agency, driver, agency driver, admin |
| 04 | [System Architecture](04-system-architecture.md) | Components, diagrams, auth flow, events & queues, maps strategy, mobile architecture, hosting stages |
| 05 | [Database ER Diagrams](05-database-erd.md) | Six domain ER diagrams |
| 06 | [Database Schema (Prisma)](06-database-schema.prisma) + [notes](06-database-schema.md) | 67 tables, validated; PostGIS SQL, constraints, partitioning, seed data |
| 07 | [API Endpoints](07-api-endpoints.md) | All user & admin endpoints, conventions, examples, WebSocket events, webhooks |
| 08 | [Matching Engine](08-matching-engine.md) | Direct / en-route / extension / open / regular-route matching, SQL, scoring, pricing formula |
| 09 | [Frontend Structure](09-frontend-structure.md) | Monorepo, website, admin and mobile app folders, shared packages |
| 10 | [Backend Structure](10-backend-structure.md) | NestJS modules, request pipeline, auth, CASL, outbox, jobs, testing |
| 11 | [Admin Panel](11-admin-panel.md) | Roles & permissions, modules, KPIs, verification & moderation tools |
| 12 | [UI/UX & Screens](12-ui-ux-screens.md) | Design tokens, components, sketches, **83 user + 47 admin screens** |
| 13 | [Roadmap](13-roadmap.md) | MVP milestones M0–M7, Phase 2 & 3, how we work, what the founder must arrange |
| 14 | [Security & Scalability](14-security-scalability.md) | Threats & controls, abuse limits, fraud rules, Indian compliance checklist, scaling plan |

## Reading order for a quick review (≈ 30 min)

1. PRD §3 (decisions), §6 (challenged assumptions), §8 (feature list), §11 (risks)
2. Matching engine §1 (what matches)
3. UI/UX §4 (screen sketches)
4. Roadmap §2 (milestones) and §4 (what you need to arrange)
