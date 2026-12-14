---
title: Understanding migration journeys
nav: Understanding journeys
description: What a journey is, the steps of the rail, and how progress and locking work.
---

A **journey** is one migration engagement. Everything you do in the dashboard
— describing the migration, scanning, quotations, signatures — belongs to a
journey, and the dashboard shows one journey at a time as a **step rail**.

## The steps of the rail

The rail has eleven steps, in this order:

| # | Step | Completes when |
|---|------|----------------|
| 1 | Create your account | You are signed in |
| 2 | Describe your migration | The journey exists — source and destination saved |
| 3 | Confirm confidentiality | Your confidentiality confirmation is recorded |
| 4 | Scan your estate | A scan is attached or accepted, or a scanner is connected |
| 5 | Send us your scan | The scan has synced (or a ZIP submission was accepted) |
| 6 | Your quote | The quote is **accepted** — a sent quote is not enough |
| 7 | Accept and sign | The mutual NDA is signed by **both** parties |
| 8 | Connect BIM Control | The organisation pairs a BIM Control device |
| 9 | Migration | Shown as upcoming (placeholder) |
| 10 | Prove it | Shown as upcoming (placeholder) |
| 11 | Hand over | Shown as upcoming (placeholder) |

## Step states

Each step is shown in one of five states:

- **Done** — ticked and read-only when you reopen it.
- **Your turn** — the customer acts now.
- **Our turn** — BI Migrations acts now.
- **Upcoming** — muted and locked.
- **Blocked** — locked with a reason line (for example, when a ZIP scan was
  rejected or the contract is not yet signed).

Only the **first not-done step** is interactive; everything after it stays
locked until the steps before it are complete.

## How the dashboard moves you forward

The dashboard advances you deliberately, never past the scan:

- Completing **Describe** or the confidentiality confirmation always lands
  you on **Scan your estate**, even when a scan has already synced — the scan
  step is where the scanner code and any existing scans live.
- Completing the **scan** step lands you on **Send us your scan**.
- Moving from **Send us your scan** to **Your quote** is your own explicit
  **Continue** choice.

## The journey's scanner code

Every journey gets a unique scanner code, formatted **ES-XXXXXXXX**, minted
when the journey is created. It pins uploads and syncs from the Estate
Scanner to this journey — see
[Estate Scanner and scan management](#/core-concepts/estate-scanner).

> **Note:** An organisation can hold many journeys, each with its own rail,
> scan, quotation and signatures. See
> [Migration journeys and multiple migrations](#/core-concepts/multiple-journeys).
