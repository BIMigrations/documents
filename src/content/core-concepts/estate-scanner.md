---
title: Estate Scanner and scan management
nav: Estate Scanner
description: Pairing the scanner, how scans are delivered, reusing existing scans, and what the send step shows.
---

The **Estate Scanner** is a desktop app that connects to your source platform
and reads your estate — the dashboards, datasets and other objects your
organisation has built. The scan it produces is what your quotation is
calculated from.

## Pairing the scanner

On **Scan your estate** (or the Devices screen), the dashboard shows a
**4-character pairing code**:

- the code uses an alphabet without look-alike characters, **expires after
  10 minutes**, and is **single-use**;
- the code is stored server-side only as an HMAC hash;
- the claiming device receives a **device token** — only its SHA-256 hash is
  stored;
- an **animated install guide** walks through install → connect → scan.

A device counts as **Online** when it has been seen in the last 30 minutes.

## One connection per organisation

The scanner connection is **org-level**: the organisation's newest
non-revoked scanner device is *the* connection, and every journey's scan step
reflects it. **Revoking** the device (on the Devices screen, or by removing
the member who paired it) disconnects the organisation and the cards return
to showing the code and install instructions. Scan *selection* remains per
journey and never touches the connection.

## How a scan is delivered

Both paths authenticate with the device token, and the organisation always
comes from the token — never from the request.

### Record-sync (the current path)

The scanner sends what the scan **found** — the estate objects themselves —
as small JSON batches. Every batch lands with a unique key, so a replay is an
upsert and never a duplicate. The scan's status advances as batches land
(`pending` → `synced`, or `failed`), and a failed batch is stored **with its
payload** so nothing is lost. While uploading, the scanner reports live
progress every 5 seconds — phase, percent and counts — which the dashboard
renders on the step.

### ZIP upload (the legacy review flow)

A scan can also arrive as an `EstateScan-*.zip` (up to 2 GiB): a manifest is
validated in full, the file is uploaded in resumable chunks, and the stored
bytes are verified against the manifest's SHA-256 and size before anything is
recorded. The submission is then **reviewed by staff**: `pending` →
`accepted` or `rejected`. A rejection **blocks the send step** with a reason
until a new scan is accepted. Re-uploading the same scan with the same bytes
replays as success; different bytes are refused.

## The scan inventory and reuse

The organisation's inventory merges both kinds of scan, newest first. From a
journey's scan step, **Use an existing scan** can attach any inventory scan
whose stored platform matches the journey's — attaching reuses the scan
without re-scanning, and the scan row itself is never moved or modified.
Attaching and detaching is open to every org member; **renaming** a scan
(its shared inventory row) is owner-or-staff, and clearing a custom name
restores the default label.

## What the send step shows

Once a scan has synced, the send step renders the estate summary: total
records plus per-type tiles for the scan's platform —

- **Domo, Tableau, Power BI:** Cards, Dashboards, Datasets, Dataflows,
  Calculated fields
- **Superset:** Charts, Dashboards, Datasets, Databases
- **Lightdash:** Charts, Dashboards, Datasets, Spaces

— with a per-type breakdown and batch counts. An attached scan that is still
syncing shows its summary honestly (never a failed one) and completes the
send step.

## Deleting scans

Deleting a scan removes its records, batches and any stored ZIP. On the
customer side this is **owner-only**; the BI Migrations team can also manage
scans. See
[Staff and customer responsibilities](#/core-concepts/staff-and-customer).
