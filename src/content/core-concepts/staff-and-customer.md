---
title: Staff and customer responsibilities
nav: Staff & customer
description: Who does what — the customer's journey responsibilities and the BI Migrations team's desk.
---

A migration is a collaboration. This page separates what your organisation
does from what the BI Migrations team does.

## The customer's responsibilities

Your organisation drives the journey's customer steps:

- **Describe** the migration — source, destination and name.
- **Confirm confidentiality** — each member confirms the agreement version.
- **Connect the Estate Scanner and send a scan** — or attach an existing
  scan from the organisation's inventory.
- **Review and accept the quotation**, choosing **Base** or **Validated**.
- **Sign the agreement** (the mutual NDA).
- **Connect BIM Control** once the contract is fully signed.

On the customer side, managing scan data (delete/rename) is **owner-only**;
attaching an existing scan to a journey is open to every member.

## The BI Migrations team's responsibilities

The team works from the **staff desk** — a view across customer
organisations:

- **One card per customer** with contacts, scans, journeys and quote state,
  plus summary tiles and filters (pending approval, waiting for quote, draft
  ready to send, quote sent, quote accepted, not drafted).
- **Per-journey quotation cards**: create a draft from the journey's attached
  synced scan, recompute it, edit the breakdown with a staff note, then
  **approve and send both quotations** — the customer still chooses the tier.
- **Company counter-signature** capture for the mutual NDA.
- **Open-specs generation** for Open Specs Only engagements.
- **Scan management** across organisations (delete/rename).
- An **email queue** view with retry for failed sends.
- **Quotation history** per organisation — past quotations, previous requests
  and an activity timeline.

Staff access is verified server-side on every customer-facing action; it is
not something the dashboard assumes.

## What the team does *not* do

**Join approvals are an organisation duty.** Approving or rejecting join
requests and managing invitations is done by your organisation's owners and
admins — the staff desk does not manage your team. See
[Organisations and team members](#/core-concepts/organisations-and-team).

## Notifications

Both sides stay informed:

- an **in-app bell** with notifications (general updates, quote-pending and
  quote-approved events);
- **branded transactional emails** for the same events.

Notifications are written server-side — for example, a new draft alerts the
team, and sending a quote alerts the customer — so both feeds reflect real
actions, not client-side state.
