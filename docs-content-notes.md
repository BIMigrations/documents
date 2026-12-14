# BI Migrations Dashboard — product facts for documentation

Gathered from the code in this repo (src/, supabase/) on 2026-12-14. Every fact
below is implemented code, not aspiration; where a feature is a placeholder or
exists only uncommitted locally, that is stated. Canonical sources are named
per section so a writer can verify or extend.

- Product: **BI Migrations** dashboard (React + Vite + TypeScript SPA, hash
  routing) backed by Supabase. Company legal name: **BI Migrations LLC**
  (`src/config.ts` COMPANY_NAME — one constant every user-facing reference reads).
- Production: https://bimigrations.com/dashboard/ (deployed into the www repo's
  `dashboard/` folder). Marketing site: bimigrations.com.
- Roles in copy: the app says "organisation" in some surfaces and "organization"
  in others (sign-up/Profile use "organization"); both mean the same entity.

## 1. Migration journey steps
<!-- ### section-steps -->

Source of truth: the dashboard's step rail — `refSteps` in
`src/screens/Dashboard.tsx` (~line 1081), sequenced by `computeStepFlow` in
`src/lib/stepFlow.ts`. Eleven steps, in this exact order:

| # | Rail key | Step name | Completes when |
|---|----------|-----------|----------------|
| 1 | `account` | Create your account | The user is signed in |
| 2 | `describe` | Describe your migration | The journey (project) exists — source + destination saved |
| 3 | `nda` | Confirm confidentiality | The viewer's confidentiality confirmation is recorded |
| 4 | `scan` | Scan your estate | A scan is attached/accepted, or a scanner device is connected |
| 5 | `send` | Send us your scan | The estate scan synced (or a legacy ZIP submission was accepted) |
| 6 | `quote` | Your quote | The quote is **accepted** (draft/sent is not enough) |
| 7 | `sign` | Accept and sign | The mutual NDA is signed by BOTH parties |
| 8 | `control` | Connect BIM Control | Blocked until step 7 is fully signed; then the org pairs a BIM Control device |
| 9 | `migrate` | Migration | Placeholder — hardcoded "upcoming" today |
| 10 | `prove` | Prove it | Placeholder — hardcoded "upcoming" today |
| 11 | `handover` | Hand over | Placeholder — hardcoded "upcoming" today |

Step states shown in the UI: `done` (ticked, read-only on reopen), `yours`
("Your turn" — the customer acts), `ours` ("Our turn" — BI Migrations acts),
`upcoming` (muted, locked), `blocked` (locked with a reason line, used when a
ZIP scan was rejected or the contract is unsigned). Only the FIRST not-done
step is interactive; everything after it is locked (`computeStepFlow`).

Auto-advance rules (`advanceTargetKey` / `staleRestoreLandingKey` in
stepFlow.ts): completing Describe or the NDA never skips the scan step — the
advance lands on "Scan your estate" even when a scan already synced; the scan
step's own completion lands on "Send us your scan"; the send step's Continue
is the viewer's explicit forward choice to "Your quote".

Migration lines (Step 2 / New Journey — `src/lib/platforms.ts`):
- Source platforms offered: Domo, Tableau, Power BI, Superset, Lightdash
  (all five are Estate Scanner-capable); Looker, Qlik Sense and
  "Power BI (rebuild)" are listed but not available yet.
- Destinations offered: Power BI, Tableau, Superset, Lightdash; Looker and
  Qlik Sense listed but not available. Domo is never a destination.
- Since migration 20261204000000 the DB accepts ARBITRARY source→destination
  pairs from the offered sets; the only refusal is a same-platform pair
  ("a migration moves between platforms").
- A destination-only objective **"Open Specs Only"** ends the journey in open
  specifications instead of a platform migration (see section 9).

Estate Scanner connectors (`SCANNER_CONNECTORS`): domo, powerbi, tableau,
superset, lightdash. Connection credentials are entered in the scanner app on
the customer's machine — the consent copy promises BI Migrations never
receives them.

Legacy note: the DB view `public.journey_timeline` (0003→0007) still carries
the early step names (e.g. step 5 "Connect your Domo instance") and is used
only by the ScanSubmit screen as the server-side truth for step-5 completion.
The rail's names above are what users see.

<!-- ### endsection -->

## 2. Organisations and team members
<!-- ### section-orgs -->

Sources: `src/lib/auth.ts`, `src/screens/SignUp.tsx`, `src/screens/Profile.tsx`,
migrations 0001/0002/0016/0041/0046.

- **Creation at signup.** The sign-up form collects email, password, full
  name, organisation name, terms acceptance (plus optional phone and job
  title). The `handle_new_user` DB trigger (0002) creates the profile AND the
  organisation, and makes the signer the org's **owner** (`org_members.role =
  'owner'`). Sign-up copy: "The first person from a domain creates the
  organization and is its admin."
- **Domain matching.** The org claims a lowercase email domain. A sign-up
  whose email domain matches an EXISTING organisation does not join directly:
  the trigger files a **join request** (`org_join_requests`, status pending)
  and the new user sees a "Waiting for approval" screen until an owner/admin
  decides. Approval (`approve_join_request` RPC) adds them as `admin` or
  `member`; rejection takes an optional reason shown on their decision screen.
  The requester can withdraw a pending request and sign up again.
- **Email invites** (0041). Owners/admins invite by email with a role
  (`admin` | `member`); the invitation email links to
  `signup?invite=<token>`; signing up with the invited address joins the org
  automatically ("you'll be added to the organization automatically").
  Invites can be revoked; they expire.
- **Roles** (`org_members.role`): `owner` | `admin` | `member`. Owners and
  admins approve join requests, manage member roles, remove members (which
  revokes devices the member paired), and see the invitations queue. Managing
  scan data (delete/rename) is deliberately **owner-only** on the customer
  side (admins are refused) — staff can too (section 8).
- **Membership rows** carry `joined_at` plus email/full-name snapshots taken
  at join time.
- **Email confirmation** is on in production: sign-up returns no session until
  the address is confirmed via the emailed link (branded confirmation email);
  the link lands on the sign-in screen and the code is exchanged there.
- The Profile page (avatar menu) is the unified account surface: Profile,
  Organisation, Members, Invitations, and "All journeys" (section 7).

<!-- ### endsection -->

## 3. Estate Scanner and scan management
<!-- ### section-scans -->

Sources: `src/lib/scans.ts`, `src/lib/journeyScans.ts`, `src/lib/scanHighlights.ts`,
`src/lib/scanAnalytics.ts`, `src/screens/Devices.tsx` (also exports
`ScannerScreen`), `src/screens/ScanSubmit.tsx`, `src/screens/ScanList.tsx`,
`src/screens/ScanSummary.tsx`, edge functions `scan-upload` (+ `scan-batch.ts`,
`scan-sync.ts`), migrations 0005/0014/0021/0022/0046/20261205000000.

**The tool.** The Estate Scanner is a separate desktop app (its own repo) that
connects to the customer's source platform and reads the estate. The dashboard
owns the connector contract: which connector the install command enables, which
estate vocabulary the ingest accepts, and what credentials the user must have
ready (entered in the scanner, never sent to BI Migrations).

**Pairing.** The Devices screen ("Connect a desktop tool") shows a 4-character
pairing code — alphabet `ABCDEFGHJKLMNPQRTUVWXY346789` (no look-alikes),
10-minute expiry, single-use, stored server-side as an HMAC hash only. The
`device-pairing` edge function handles create / claim / status / revoke; the
claiming device receives a bearer **device token** (only its SHA-256 hash is
stored). A `scanner_devices` mirror row carries name, token hash,
status `active`|`revoked`, and `last_seen_at`; "Online" = seen within the last
30 minutes. An animated install guide walks through install → connect → scan.

**Connection model.** ORG-LEVEL, one device at a time
(`src/lib/journeyDevices.ts`): the org's newest non-revoked `scanner_devices`
row is THE connection, and every journey's Step 4 reflects it. Revocation
(Devices screen, or removing the member who paired it) disconnects the org and
the cards return to showing the code + install instructions. Scan *selection*
is per-journey and never touches the connection.

**Two scan delivery paths** (both authenticate with the device token; the
org always comes from the token, never from the request):
1. **ZIP path** (`scan-upload`, legacy review flow): two-step resumable upload.
   `action=init` fully validates a manifest (schema_version 1, ~15 required
   keys incl. scan/device/project UUIDs, ISO timestamps, counts, zip name/size/
   sha256) and returns a signed TUS upload URL; the `EstateScan-*.zip` (max
   2 GiB) is uploaded in TUS chunks; `action=complete` streams the stored object
   back through an incremental SHA-256 and rejects the scan unless BOTH
   zip_sha256 and zip_size_bytes match the actual bytes. Only then is a
   `scan_submissions` row written (status `pending` → `reviewed` →
   `accepted`/`rejected` via staff review; a rejection BLOCKS the send step
   with a reason until a new scan is accepted). Idempotent per device: same
   scan_id + same hash replays as success, different bytes → 409.
2. **Record-sync path** (`scan-batch`): the scanner sends what the scan FOUND —
   the estate objects themselves — as small JSON batches
   (`{action:"sync", client_scan_id, client_batch_id, scan{...}, records[...]}`)
   to the same scan-upload URL. Rows land in the dedicated `scans` schema:
   `scans.scans` UNIQUE(org_id, client_scan_id), `scans.sync_batches`
   UNIQUE(org_id, client_batch_id), `scans.records` UNIQUE(scan_id,
   client_record_id) — every replay is an upsert, never a duplicate.
   `sync_status` (`pending`|`synced`|`failed`) advances as batches land; a
   failed batch is recorded in `scans.sync_failures` WITH its payload so
   nothing is lost. While uploading, the scanner POSTs a live progress report
   every 5 seconds (phase, percent, counts per type) that the dashboard renders.

**Scan inventory & reuse.** The org's inventory merges BOTH stores
(`fetchOrgScans`; kinds `sync` | `zip`, newest first). A scan can be attached
to a journey via `journey_scans` (scan_sync_id XOR scan_submission_id) — the
"Use an existing scan" picker on Step 4, platform-filtered by the scan's STORED
platform (normalised: "Domo" == "domo"; never a name match). Attach/detach are
open to every org member (20261210120000); the scan row itself is never moved
or modified. Renaming (`rename_scan`, custom_name ≤120) is owner-or-staff
because it writes the org's SHARED inventory row; an empty name restores the
default label ("Estate scan <id8>" or "scan_<hash8>.zip").

**What the send step shows.** Once a scan synced, the step renders the estate
summary: total records, per-type tiles chosen by the scan's platform — Domo/
Tableau/Power BI: Cards, Dashboards, Datasets, Dataflows, Calculated fields;
Superset: Charts, Dashboards, Datasets, Databases; Lightdash: Charts,
Dashboards, Datasets, Spaces — plus a per-type breakdown and batch counts.
An explicitly attached scan shows its summary while still syncing (never when
failed) and completes the send step.

**Deletion.** `delete_scan` removes the submission, the scans-schema row (its
records/batches cascade) and the stored ZIP (best effort) — refused unless the
caller is the org's owner or staff.

<!-- ### endsection -->

## 4. Quotations
<!-- ### section-quotes -->

Sources: `src/lib/quote.ts`, `src/lib/quoteEngine.ts`, `src/lib/staff.ts`,
`src/components/ref/quoteStaffCard.tsx`, `src/components/ref/jrnDetail.tsx`
(QuoteTierChoice), migrations 0024/0030/0031/0034/0037/0038/20261202000000/
20261209000000/20261209170000/20261209180000/20261210160000.

- **One quote per journey** (`quotes.project_id`; partial unique index).
  Status machine: `draft` → `sent` → `accepted`.
- **Prices are CALCULATED, never typed.** The quote engine prices the synced
  scan's object counts (`scans.records` object_type breakdown) from a price
  book; money is carried in whole cents end to end. The book is dynamic:
  drafts price from the staff-editable `price_seed` table (dollars, since
  20261209170000); open-specs orgs price from `spec_price_book`. Editing a
  seed row changes the NEXT draft only — issued snapshots never move.
- **Two tiers.** **Base** = the calculated breakdown ("Every line at its base
  price — the migration work itself"). **Validated** = the same breakdown with
  every line tripled (×3 multiplier — "Adds the verification pass on top of
  the base work").
- **The draft snapshots its numbers** (line_items, base_total_usd,
  validated_total_usd, price_version) at draft time; staff can Recompute from
  the latest synced scan or store an edited breakdown + note while it is still
  a draft. A sent or accepted quote can never be recomputed.
- **Staff send BOTH quotations** (20261210160000): the draft goes out with both
  option totals and the full breakdown, tier unset — nothing is charged yet
  and no option is pre-picked. A draft without calculated totals cannot be
  sent (recompute first).
- **The customer chooses at accept** (20261209180000): the quote step renders
  two selectable cards (Base / Validated; the staff-suggested option badged
  "Suggested"), a live "You will be charged $X." line, then Accept quote. The
  chosen tier, its stored total, and `not_selected_tier` (always the opposite)
  are recorded together; a DB guard accepts only an amount equal to the stored
  total of the chosen option, so a tampered client can charge nothing but the
  two stored options. Legacy no-totals quotes keep a plain accept.
- **Staff desk statuses** (the desk's colours, `StaffQuoteStatus`): `none`
  (grey — nothing priced yet), `pending` (red — scan synced, waiting for the
  quote), `draft` (green — draft ready to review/send), `sent`, `accepted`.
  Desk filters: All customers, Pending approval, Waiting for quote, Draft
  ready to send, Quote sent, Quote accepted, Not drafted.
- Legacy pre-engine quotes (hand-typed amount, no snapshot) can be re-issued
  as a fresh calculated draft (`reissueLegacyQuote`) — only those.

<!-- ### endsection -->

## 5. NDA / confidentiality flow
<!-- ### section-nda -->

Sources: `src/lib/nda.ts`, `src/components/ref/NdaFlow.tsx`, `src/lib/ndaLock.ts`,
`src/lib/pdfGenerator.ts`, edge function `nda-document`, migrations
0008/0009/0010/0026/0027/20261201180000/20261201181000.

Two distinct signing events, both per journey (project-stamped; NULL-project
rows are legacy/org-wide and count for every journey):

1. **Step 3 — "Confirm confidentiality".** The member confirms the current
   confidentiality agreement version (`confirm_confidentiality` RPC). This is
   per USER per document version and unlocks the scan/quote stages. The
   dashboard's describe-lock ties the describe step's editability to the first
   signing event.
2. **Step 7 — "Accept and sign".** The mutual NDA (a `nda_documents` row —
   latest by created_at is served; body is hash-locked legal text verified by
   SHA-256 before every PDF render) is signed by:
   - the **user** (`sign_nda` RPC), and
   - the **company** (`sign_nda_company` RPC — staff-only, verified against the
     JWT's is_staff claim; a real signing action, never a seeded record).
   "Fully signed" = company + user signature on the latest document. This is
   what completes step 7 and unlocks step 8 (BIM Control); `ndaLock` renders
   which signature is missing.

Signature options (20261201180000/1181000): `initials` (auto-rendered from the
signer's initials), `fullname` (script rendering of the full name), or `drawn`
(hand-drawn pad → transparent PNG). The chooser order is Full name → Initials
→ Draw. The on-screen confirmed step deliberately shows no signature preview;
the record and the PDF carry it.

**PDF.** Generated server-side by the `nda-document` edge function, immutable,
self-healing (stale PDFs regenerate), requires BOTH signatures; a short-lived
signed URL is returned. The company's counter-signature comes from a common
template (`company_signature`, staff-only to read; capturing it retroactively
counter-signes customer-signed agreements still missing the mark).

**Immutability & evidence.** Signature/confirmation tables have immutability
triggers and no client write policies; the server captures the timestamp and
requester IP; each record stores the document's SHA-256. The agreement text
covers purpose, confidential information, scan-data ownership (output belongs
to the customer; deleted within twelve months after the project closes unless
agreed otherwise), term, and e-signature evidence. Governing law: England and
Wales.

<!-- ### endsection -->

## 6. BIM Control device pairing and download
<!-- ### section-bimcontrol -->

Sources: `src/lib/pairing.ts`, `src/screens/Dashboard.tsx` (control card),
`supabase/functions/device-pairing/index.ts` + `journeys.ts`, PR #24
(branch linus/23-device-journeys, merged).

- **What it is.** BIM Control is the second desktop tool — the console that
  will run and monitor the migration ("Connects a worker machine. Nothing runs
  until a migration starts."). Step 8 "Connect BIM Control" is blocked until
  the contract (mutual NDA) is fully signed; the lock markers name the missing
  signature. An open-specs engagement runs NO platform migration, so the step
  completes on its own there and the pairing card is withheld.
- **Pairing.** Same device-pairing edge function as the scanner, with
  `tool: "bim-control"`. Codes are tool-scoped (an estate-scanner code can
  never satisfy a bim-control claim and vice versa) and additionally gated
  server-side: a bim-control code is only minted for an org whose contract is
  signed — refused with "BIM Control requires a signed contract. Complete
  contract signing first." There is deliberately NO local dev fallback for
  bim-control codes (a fallback would bypass the gate). The dashboard card
  offers the CLI line `bimcontrol connect` and polls the code's status.
- **Token isolation.** bim-control devices live in `public.devices` with
  tool='bim-control' and are NEVER mirrored into `scanner_devices`; a
  bim-control token cannot touch list-projects or scan-upload, and an
  estate-scanner token cannot drive the bim-control actions.
- **Journey API for the console** (merged PR #24, bimdash#23; deployed to the
  hosted function):
  - `list-journeys` `{device_token}` → `{org_id, journeys:[{id, name,
    source_platform, target_platform, quote_status, accepted, scan}]}`.
    `quote_status` is none|sent|accepted (a staff-only draft reads as none);
    `scan` is the journey's latest recorded, non-rejected scan
    `{scan_id, size_bytes, sha256, uploaded_at}` or null. The org comes from
    the token, never from the request.
  - `download-scan` `{device_token, journey_id}` → `{url, sha256, size_bytes,
    scan_id}` — a short-lived (120 s) signed URL to the export ZIP in the
    PRIVATE scan-packages bucket. Refused 403 `quote_not_accepted` unless that
    journey's quote is accepted (the dashboard is the lock; the console
    checks too) and 404 `no_scan` when the journey has no downloadable ZIP
    (a record-synced scan has no ZIP to serve).

<!-- ### endsection -->

## 7. Multiple journeys per organisation
<!-- ### section-journeys -->

Sources: `src/lib/journeySummaries.ts`, `src/lib/projects.ts`,
`src/screens/NewMigration.tsx`, `src/components/ref/JourneysModals.tsx` (All
Journeys / New Journey popups), `src/screens/Profile.tsx` (JourneysSection),
migration 20261202000000_multi_journey (+ 20261205000000 for scanner codes).

- Since 20261202000000 an organisation can hold MANY journeys ("migration
  projects" rows). A journey = one `projects` row with name, source_platform,
  target_platform, a unique scanner code `ES-XXXXXXXX` (minted once at
  creation), and its own NDA signatures/confirmations, quote, and scan
  associations.
- **The `journey_summaries` view** (security_invoker) gives one row per journey
  with the per-journey facts the UI ladders read: confirmed_by_viewer,
  nda_user_signed, nda_company_signed, quote_status (draft|sent|accepted|null),
  scan_submitted, scan_synced, scanner_connected, scanner_code,
  is_dashboard_journey (legacy flag; newest-first ordering keeps existing orgs'
  default journey unchanged).
- **Switching.** The dashboard header offers "All Journeys" and "New Journey"
  popups; journeys are selected via `?project=<id>` on `#/dashboard`. The
  Profile page's third section "All journeys" lists them (rows navigate to the
  dashboard with that project selected). Creating a journey closes the popup
  with a "Welcome to your new journey" toast.
- **Creation surfaces.** `/migrations/new` (NewMigration screen: source line
  grid → destination line grid → name) and the New Journey popup (same
  selector, destination chips greyed by `destinationAvailableWith` — a
  same-platform destination is disabled). Default project naming
  (`resolveProjectName`) proposes a name from the line when left blank.
- **Per-journey status ladder** (`journeyStatusLabel`, the same ladder the
  step rail follows, collapsed to one line): "Confirm confidentiality" →
  "Connect the Estate Scanner" / "Ready for your scan" → "Preparing your
  quote" → "Quote awaiting acceptance" → "Awaiting contract signature" →
  "In migration" (or "Specifications in preparation" for open-specs).
- Everything journey-scoped: quotes (section 4), NDA signatures (section 5),
  scan associations (section 3), the scanner code a code-carrying upload binds
  to, and the staff desk's per-journey quote cards (section 8). The Estate
  Scanner CONNECTION stays org-level (section 3).

<!-- ### endsection -->

## 8. Staff vs customer responsibilities
<!-- ### section-staff -->

Sources: `src/lib/staff.ts`, `src/screens/Staff.tsx`,
`src/components/ref/quoteStaffCard.tsx`, `src/lib/notifications.ts`,
migration 0033/0034/20261209000000.

**Who is staff.** The app's one staff test is the JWT's
`app_metadata.is_staff` claim (`isStaffUser`; the server-side `is_staff()`
reads the same anchor). Staff read ACROSS orgs through staff SELECT policies;
every customer-facing write goes through a security-definer RPC that
re-verifies the claim server-side.

**Staff desk** (`/staff`, "Customer desk" — "Every customer who wants a
migration — progress, scans and quotes"):
- One card per customer (org) with contacts, scans, journeys, quote state;
  summary tiles and the filter list (section 4); a pending banner ("N
  customers waiting for your quote") when a synced scan awaits a quote or a
  draft is ready to send.
- Per-JOURNEY quote cards (20261209000000): create draft from the journey's
  attached synced scan, Recompute, edit breakdown + staff note, then
  **Approve and send** BOTH quotations (no tier pick server-side — the
  customer chooses; the staff-suggested option is only badged on the
  customer's cards).
- Company counter-signature capture (section 5) and open-specs
  generate/regenerate (section 9) are staff actions.
- Staff manage ALL scans (delete/rename — the owner rule applies to customers
  only).
- **Email queue**: the 25 newest `email_outbox` rows (queued/sent/failed) with
  a Retry for failed rows — staff-only by RLS (customers have no SELECT policy
  on the outbox at all).
- Quotation history per org: past quotations, previous requests, sent records
  and an activity timeline (`customer_activity` view), collapsed by default.

**Customer responsibilities** (the journey rail, sections 1–7): describe the
migration, confirm confidentiality, connect the Estate Scanner and send a scan
(or attach an existing one), review and accept the quote choosing Base or
Validated, sign the agreement, connect BIM Control.

**Notifications.** An in-app bell (`notifications`, kinds general |
quote_pending | quote_approved) plus branded transactional emails. Rows are
written SERVER-SIDE only (triggers/RPCs — e.g. the draft trigger alerts staff,
the approval RPC alerts the customer); the client only reads its own feed and
marks it read. The email outbox is drained by the `send-queued-emails` edge
function through SMTP.

**Join approvals are an ORG duty, not a staff duty**: owners/admins of the
customer's organisation approve/reject join requests and invites (section 2) —
the staff desk does not do this.

<!-- ### endsection -->

## 9. Adjacent facts a writer will need
<!-- ### section-adjacent -->

- **Open-specs engagement** (`src/lib/openSpecs.ts`, edge function `open-specs`,
  migration 20261127160000): destination "Open Specs Only" — the deliverable is
  the estate's open specifications PDF, not a platform migration. Lifecycle:
  `pending` (no document) → `generated` (stored, downloadable) → `delivered`
  (the notification email really left the relay). Generation is STAFF-only and
  bumps the version; download is a short-lived signed URL for org members and
  staff. The deliverable card renders on the journey's final step; BIM Control
  is not needed ("Not needed — a specs-only engagement runs no platform
  migration").
- **Welcome popup for newly registered members** (`src/lib/welcomePopup.ts`,
  `src/components/WelcomePopup.tsx` — implemented 2026-12-14, LOCAL/UNCOMMITTED
  at the time of writing): an informational, read-only popup shown at most once
  per user (localStorage flag `bi-migrations.welcomeShown`) when a newly
  joined, non-owner member (joined within 7 days) enters an organisation that
  already has at least one journey. It names the org, the journey, the
  source→destination line, and the org's current stage with a neutral
  team-phrased description; the stage ladder (`welcomeStageForJourney`) maps
  org-level facts to rail steps 3–8 (and Migration for open-specs).
- **Theme**: light/dark/system switcher; the dashboard honours the marketing
  site's saved theme (shared `bi-migrations-theme` localStorage key) and
  applies it pre-paint.
- **Auth screens**: sign-in, sign-up (with invite + domain-match flows and a
  branded check-your-inbox confirmation screen), forgot/reset password
  (branded recovery email; reset lands on `/#/reset-password`).
- **Contact page lead capture** (edge function `contact`): the marketing
  site's contact form posts a lead via SMTP; disabled on localhost.
- **Video events** (edge function `video-events`): marketing-site video
  analytics ingestion.
- **Realtime**: Supabase realtime subscriptions keep join-request decisions,
  org progress, and journey data live without manual refresh.

<!-- ### endsection -->

## 10. Terminology quick reference
<!-- ### section-terms -->

| Term | Meaning in the product |
|------|------------------------|
| Journey | One migration engagement (`projects` row); the step rail is per journey |
| Migration line | A source→destination platform pair (e.g. Domo → Power BI) |
| Open Specs Only | Destination-only objective: deliverable is a specifications PDF |
| Estate | The customer's BI estate on the source platform (dashboards, datasets, …) |
| Estate Scanner | Desktop app that scans the estate; org-level connection |
| BIM Control | Desktop console for running/monitoring the migration; contract-gated |
| Scanner code | `ES-XXXXXXXX` unique per journey; pins an upload/sync to that journey |
| Scan (sync) | Record-sync delivery into the `scans` schema (records, batches) |
| Scan (ZIP) | Legacy review flow: manifest + ZIP upload, staff review accepts/rejects |
| Synced | `scans.scans.sync_status = 'synced'` — the scan's records all landed |
| Attached scan | An existing scan associated to a journey via `journey_scans` (reuse) |
| Quote draft | Staff-side priced snapshot (`quote_drafts`), invisible to customers |
| Base / Validated | The two quotation tiers (calculated / ×3 with verification pass) |
| Suggested | Badge for the tier staff leaned toward (customer still chooses) |
| Confirm confidentiality | Step 3 — per-user confirmation of the agreement version |
| Accept and sign | Step 7 — mutual NDA signed by user + company |
| Fully signed | Company + user signature on the latest NDA document |
| Owner / Admin / Member | Org roles (`org_members.role`) |
| Staff | JWT `app_metadata.is_staff`; the /staff desk across orgs |
| Your turn / Our turn | Rail states: customer acts / BI Migrations acts |

<!-- ### endsection -->
