---
title: Migration journeys and multiple migrations
nav: Multiple journeys
description: An organisation can run many journeys side by side — how they are created, switched and tracked.
---

An organisation is not limited to one migration. It can hold **many
journeys**, each an independent engagement with its own progress, scan,
quotation and signatures.

## What each journey has

Every journey has:

- a **name** and its **migration line** (source → destination);
- a unique **scanner code**, formatted `ES-XXXXXXXX`, minted once at
  creation;
- its own **confidentiality confirmations** and **NDA signatures**;
- its own **quotation**;
- its own **scan associations** — which existing scans feed it.

The **Estate Scanner connection stays org-level**: one scanner serves the
whole organisation, while scan *selection* is per journey.

## Creating a journey

Two surfaces create journeys, with the same selector:

- the **New Journey** popup from the dashboard header;
- the **/migrations/new** screen.

Pick the **source** line, then the **destination** line — a destination
matching the source is disabled, because a migration moves between platforms
— and give the journey a name. If you leave the name blank, a default is
proposed from the line you chose. Creating a journey closes the popup with a
"Welcome to your new journey" confirmation.

## Switching between journeys

- The dashboard header offers **All Journeys** and **New Journey** popups.
- A journey is selected with `?project=<id>` on the dashboard address.
- The **Profile page** lists every journey under **All journeys**; selecting
  a row opens the dashboard with that journey.

## Reading a journey's status at a glance

Each journey's status collapses to one line, following the same ladder as its
step rail:

**Confirm confidentiality** → **Connect the Estate Scanner** / **Ready for
your scan** → **Preparing your quote** → **Quote awaiting acceptance** →
**Awaiting contract signature** → **In migration** (or **Specifications in
preparation** for an open-specs engagement).

> **Note:** Journeys are independent. Signing one journey's NDA or accepting
> its quote never changes another journey's progress.
