---
title: Migration stages and progress tracking
nav: Stages & progress
description: How the dashboard tracks where each journey is — step states, locking, and live updates.
---

Progress in BI Migrations is tracked per journey on the **step rail**. This
page describes what the rail tracks and how it behaves.

## What the rail tracks per journey

For each journey, the dashboard keeps track of:

- whether **you** confirmed the current confidentiality agreement;
- whether the journey's NDA is signed by the **user** and by the **company**;
- the **quote status** — nothing yet, draft (staff-side), sent, or accepted;
- the **scan state** — whether a scan was submitted and whether it has
  synced;
- whether a **scanner is connected** for the organisation;
- the journey's **scanner code**.

## Step states and locking

Every step renders in one of five states:

| State | Meaning |
|-------|---------|
| Done | Ticked; reopening it shows a read-only review |
| Your turn | The customer acts now |
| Our turn | BI Migrations acts now |
| Upcoming | Muted and locked |
| Blocked | Locked with a reason line (a rejected ZIP scan, or an unsigned contract) |

Only the **first not-done step** is interactive. Everything after it is
locked until the steps before it complete — the rail never lets a later step
run ahead of an earlier one.

## Deliberate advancement

The dashboard advances you with intent:

- Completing **Describe** or the confidentiality confirmation lands on
  **Scan your estate** — never past it — even when a scan has already synced.
- Completing the **scan** step lands on **Send us your scan**.
- **Send us your scan** advances to **Your quote** only through its own
  **Continue** button — your explicit choice.

## Live updates

Progress updates **live**: join-request decisions, org progress and journey
data are pushed to the dashboard as they happen, without a manual refresh.

## Status at a glance

Outside the rail, a journey's status collapses to a single line — the same
ladder the rail follows: *Confirm confidentiality → Connect the Estate
Scanner / Ready for your scan → Preparing your quote → Quote awaiting
acceptance → Awaiting contract signature → In migration* (or *Specifications
in preparation* for open-specs engagements).

> **Note:** Reopening a completed step never changes it — completed steps are
> read-only reviews, so progress is never reset by looking back.
