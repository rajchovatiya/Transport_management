# 14 — Security, Compliance & Scalability Strategy

Target standard: **OWASP ASVS Level 2** for the API, web and admin; OWASP MASVS-L1 for the mobile app.

## 1. Main threats and our answers

| Threat | Example | Controls |
|---|---|---|
| OTP abuse / SMS pumping | Bots trigger thousands of OTP SMS (cost attack) | +91 only · per-phone/IP/device limits · CAPTCHA after anomalies · daily SMS spend cap with alert · prefix anomaly detection |
| Account takeover | Stolen OTP, SIM swap, stolen refresh token | Short OTP TTL, 3 attempts · refresh rotation with reuse detection · new-device notification · session list & remote logout |
| Contact scraping | Competitor/scammer harvests phone numbers | Numbers never in public HTML/API lists · reveal only after login · daily quotas by trust tier · bot detection · watermark/honeypot listings |
| Fraud listings & scams | Fake loads asking for "token money"; fake trucks | Verification tiers · content rules (advance/UPI/phone in text) · velocity limits · duplicate RC/GST/device detection · reports · safety warnings |
| Cross-org data access (IDOR) | Agency A opens Agency B's booking by changing an ID | Central CASL policies + automatic org scoping in Prisma + UUIDs + permission test matrix |
| Document leakage | RC/DL/GST files exposed | Private S3 bucket · 5-minute signed URLs after permission check · virus scan · EXIF removal · access logged |
| Admin compromise | Phished admin password | Separate admin app/domain · mandatory TOTP · least-privilege roles · PII masked · anomaly alerts · IP allow-list option |
| Injection & XSS | Malicious input in chat or listing | Zod validation · Prisma parameterised queries (TypedSQL for raw) · output encoding · strict CSP · sanitised rich text (CMS only) |
| DoS / scraping load | Bot floods search | CDN + WAF (rate rules, bot control) · API rate limits · cached search · autoscaling |
| Supply-chain attack | Malicious npm package | Lockfile, pinned versions, Dependabot, `npm audit`, CodeQL, minimal dependencies, secrets scanning |
| Payment fraud (P2) | Fake payment success | Razorpay signature verification server-side · webhooks as source of truth · idempotency |

## 2. Authentication

- **Users:** phone OTP (6 digits, 5 min, HMAC-stored in Redis, 3 attempts, 30 s resend, 5/hour/phone, 20/hour/IP).
- **Tokens:** access JWT 15 min (asymmetric keys with `kid`, rotated quarterly); opaque refresh token 30 days, rotated on every use, stored hashed; reuse ⇒ whole session family revoked.
- **Web:** refresh token in httpOnly + Secure + SameSite=Lax cookie; CSRF double-submit token on refresh; access token only in memory.
- **Mobile:** refresh token in Keychain/Keystore via SecureStore.
- **Admins:** email + Argon2id password (min 12 chars, breached-password check) + mandatory TOTP; 8 h session; re-auth for sensitive actions.
- **New device login** triggers a notification to the user.

## 3. Authorization

- Roles: platform (customer / agency / independent driver) × org role (owner / manager / staff / driver) × admin permissions.
- One policy layer (CASL) for all checks; controllers declare required abilities.
- Org scoping enforced **twice**: policy check + Prisma extension that adds `orgId` filters to org-owned models.
- Automated **permission matrix tests**: every role × every endpoint, expected allow/deny.

## 4. Abuse limits (defaults, all admin-configurable)

| Action | New / unverified | Verified (GST/DL/RC) |
|---|---|---|
| OTP requests | 5 per hour per phone; 20 per hour per IP | same |
| Contact reveals | 15 per day | 60 per day |
| Enquiries sent | 20 per day | 100 per day |
| Multi-carrier enquiry | up to 3 carriers | up to 5 carriers |
| Active truck posts | 3 (driver) / 10 (agency) | up to fleet size × 2 |
| Load posts | 5 per day | 30 per day |
| Chat messages | 30 per minute | 30 per minute |
| Search API (anonymous) | 60 per minute per IP | 120 per minute per user |

## 5. Fraud prevention rules (MVP)

| Rule | Signal | Action |
|---|---|---|
| Advance-payment language | "advance", "token amount", "booking fee", "pay first" in listing/chat | Flag + show safety warning in chat |
| Payment identifiers in text | UPI IDs, bank account patterns, phone numbers in descriptions | Block in listings; warn in chat |
| Posting burst | > N posts in M minutes | Throttle + flag |
| Duplicate identity | Same RC / DL / GSTIN / PAN / device across many accounts | Flag for review; block if blocklisted |
| Impossible listing | Same vehicle posted in two far-apart cities for same date | Reject (exclusion constraint) + flag |
| Report spike | ≥ 3 reports in 7 days | Auto-hide listings pending review |
| Brand-new + high activity | Account < 48 h with many reveals/enquiries | Lower limits, CAPTCHA |

All rules write a **TrustSignal**; admins review in the Trust & Safety queue. Thresholds are settings, not code.

## 6. Data protection

| Data | Protection |
|---|---|
| In transit | TLS 1.2+ everywhere, HSTS (preload), certificate pinning in mobile app (P2) |
| At rest | RDS, S3, ElastiCache, backups encrypted with AWS KMS |
| Sensitive fields | PAN, DL numbers, document numbers, TOTP secrets: application-level envelope encryption (KMS data keys) + HMAC for lookups |
| Phone numbers | Stored plain (needed for login) but never returned in lists; masked in logs and admin by default |
| Logs | PII redaction (phones, tokens, OTPs, document numbers) in the logger; 180-day retention in India |
| Secrets | AWS Secrets Manager; never in Git; secrets scanning in CI |
| Backups | Automated daily + point-in-time recovery (7–35 days); monthly restore test |
| Aadhaar | **Not collected.** If identity proof is needed later: DigiLocker flows only |

## 7. Documents & uploads

Presigned uploads (size ≤ 10 MB; allowed types: JPEG, PNG, WebP, PDF) → server-side MIME sniffing → ClamAV scan → image re-encode (removes EXIF/GPS) → thumbnails. Private files only through short-lived signed URLs after a permission check; every access to KYC documents is logged.

## 8. Indian legal & regulatory checklist

| Area | What applies | What we do |
|---|---|---|
| **DPDP Act 2023 + DPDP Rules 2025** (obligations phase in through 2027) | Consent, notice, purpose limitation, data principal rights, breach notification, security safeguards, retention limits | Clear notice at signup; consent records; data export & deletion; retention schedule; breach response plan (notify the Data Protection Board and affected users; detailed report within 72 h); appoint a contact for data questions |
| **IT Act + IT (Intermediary Guidelines) Rules 2021** | Platform hosting user content | Terms of use & privacy policy; **grievance officer** (acknowledge complaints within 24 h, resolve within 15 days); act on unlawful-content notices within legal timelines |
| **CERT-In Directions (2022)** | Security incident reporting and logs | Report notifiable incidents to CERT-In **within 6 hours**; keep logs **180 days in India**; sync clocks via NTP |
| **TRAI TCCCPR / DLT** | Commercial SMS | Register entity, sender header and every SMS template on DLT before sending |
| **WhatsApp Business policy** | Messaging users | Opt-in recorded; approved templates; easy opt-out |
| **GST / e-way bill** | Goods movement documents | MVP: record e-way bill number + validity reminders. P2: validation via API. P3: generation via GSP with consignor/transporter authorisation |
| **Maps** | Depiction of India's boundaries | Use map providers that display India's official boundaries for Indian users |
| **Consumer protection (e-commerce rules)** | Possibly applicable to a services marketplace | Lawyer to confirm; publish seller (carrier) details, grievance process, no fake reviews (reviews only from completed bookings) |
| **Payments (P2/P3)** | Razorpay as payment aggregator | No card data stored; credits are non-refundable platform credits, not a money wallet; commission model only after CA/legal review (GST on GTA, TDS/TCS rules) |

*This is a technical checklist, not legal advice. A lawyer and a chartered accountant should review it before launch and before monetisation.*

## 9. Infrastructure security (AWS)

- Separate AWS accounts (or at minimum separate VPCs) for staging and production; MFA on root; no daily use of root.
- VPC with private subnets for DB/Redis/containers; only the load balancer is public.
- Security groups by least privilege; DB not reachable from the internet.
- IAM roles per service (no long-lived access keys in containers).
- WAF on CloudFront/ALB (managed rule sets + rate-based rules).
- CloudTrail + GuardDuty enabled; alerts to the founders' email/phone.

## 10. Secure development process

| Step | Practice |
|---|---|
| Code | TypeScript strict, shared validation, secure defaults in core modules |
| Review | Every change reviewed (by you + automated checks); security-sensitive changes flagged |
| CI | Lint, type-check, tests, CodeQL (SAST), dependency audit, secrets scan, container image scan |
| Pre-launch | OWASP ZAP scan + manual penetration test checklist (auth, IDOR, uploads, rate limits, admin) |
| After launch | Responsible-disclosure page (`/security`); bug bounty later |

## 11. Mobile app security

SecureStore for tokens · no secrets in the app bundle · Hermes bytecode · HTTPS only · deep-link validation · screenshot blocking on document screens (Android) · Play Integrity check for sensitive actions (P2) · certificate pinning (P2).

## 12. Incident response

1. Detect (alerts, user report, CERT-In notice).
2. Contain (revoke tokens/keys, block IPs, disable feature flag).
3. Assess impact (what data, how many users).
4. Notify: **CERT-In within 6 hours** for reportable incidents; Data Protection Board and affected users per DPDP Rules.
5. Recover & post-mortem; update controls.

A one-page runbook with contacts lives in `docs/runbooks/` (created in M7).

---

## 13. Scalability strategy

### 13.1 Design capacity (without re-architecture)

| Dimension | Capacity target |
|---|---|
| Organisations | 1,00,000 |
| Users | 10,00,000 |
| Active listings (truck posts + routes) | 50,000 |
| Searches | 100 per second peak |
| Concurrent WebSocket connections | 20,000 |
| Notifications | 1 million per day |

### 13.2 How each layer scales

| Layer | Approach |
|---|---|
| CDN | Static assets, images and SEO pages cached at the edge (ISR) |
| API | Stateless containers behind a load balancer; autoscale on CPU / request rate; horizontal |
| WebSockets | Socket.IO with Redis adapter; WebSocket-only transport (no sticky sessions needed) |
| Workers | Scale per queue independently; heavy queues (notifications, matching) get their own workers |
| PostgreSQL | Good indexes (partial GiST for active listings) → RDS Proxy/PgBouncer → read replica for search & analytics → partition big log tables → split matching reads to its own replica |
| Redis | ElastiCache; separate instances for cache vs queues when needed |
| Search | Postgres + PostGIS is enough for this scale; OpenSearch only if text search needs grow |
| Files | S3 + CloudFront; no files through API servers |
| Analytics | Rollup tables now; warehouse (ClickHouse/BigQuery) in Phase 3 |

### 13.3 Known bottlenecks & mitigations

| Bottleneck | Mitigation |
|---|---|
| Spatial candidate queries at peak | Partial indexes, 60 s result cache for popular lanes, read replica |
| Reverse-match fan-out on popular lanes | Waves (top 10 → next 20), per-user caps, digests, queue concurrency limits |
| Lane geometry provider limits/cost | Permanent cache per lane; batch pre-compute for top 2,000 lanes; fallback to straight-line estimate |
| Notification spikes | Per-channel rate limits; priority queues (OTP > booking > alerts > marketing) |
| Chat history growth | Cursor pagination, partitioning when large |
| Hot rows (counters like viewCount) | Increment in Redis, flush to DB in batches |

### 13.4 Reliability & graceful degradation

| Failure | Behaviour |
|---|---|
| Maps provider down | Matching uses straight-line × road factor; new lane paths queued for retry |
| SMS provider down | Fallback to second SMS provider or WhatsApp authentication template |
| WhatsApp down | Push + in-app still delivered; WhatsApp retried |
| Redis down | API serves without cache; OTP & rate limits fail **closed** (safer); queues resume from outbox |
| Worker down | Outbox keeps events; nothing lost; alerts fire |
| Database failover | Multi-AZ automatic failover (~1–2 min); app retries |

Targets: **99.9% availability, RPO ≤ 5 min, RTO ≤ 1 h.** Health checks (`/health/live`, `/health/ready`) drive automatic restarts.

### 13.5 Cost control (important while the service is free)

- Cache lane geometry forever; load maps only in map view; city search uses our own database.
- Verification API calls only when a user asks for a badge, once per document.
- WhatsApp only for opted-in, high-value events; push for the rest.
- SMS spend cap per day with alerts.
- Start on Stage 0/1 hosting (see 04) and grow only on real load.
- Monthly cost review per active user.
