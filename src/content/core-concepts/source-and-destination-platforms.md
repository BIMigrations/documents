---
title: Source and destination platforms
nav: Platforms
description: Which platforms can be a source, which can be a destination, and the rules for migration lines.
---

A journey's **migration line** is its source → destination pair, chosen when
the journey is created.

## Available platforms

| Role | Platforms |
|------|-----------|
| Source | Domo, Tableau, Power BI, Superset, Lightdash |
| Destination | Power BI, Tableau, Superset, Lightdash |

Also listed in the interface but **not available yet**: Looker, Qlik Sense
and "Power BI (rebuild)" as sources; Looker and Qlik Sense as destinations.
**Domo is never a destination.**

## Rules for a migration line

- Any **source → destination** pair from the offered sets is accepted — the
  platform does not restrict combinations.
- The one refusal is a **same-platform pair**: a migration moves between
  platforms, so the destination selector disables the chosen source.
- A journey can also be created with the destination-only objective
  **Open Specs Only** — see
  [Migration design and specifications](#/core-concepts/design-and-specifications).

## The Estate Scanner connectors

The Estate Scanner ships connectors for all five available sources:
**domo**, **powerbi**, **tableau**, **superset** and **lightdash**. The
install command enables the connector for your journey's source platform.

> **Important:** Connection credentials for your source platform are entered
> **in the Estate Scanner app on your machine**. They are never entered in
> the dashboard and never sent to BI Migrations.

## Where the line matters

- The **scan summary** on the send step picks its per-type tiles from the
  scan's platform (for example, Domo scans show Cards, Dashboards, Datasets,
  Dataflows and Calculated fields).
- The **existing-scan picker** filters scans by their stored platform, so a
  Domo journey is offered Domo scans.
- The **BIM Control** console lists each journey with its source and target
  platforms.
