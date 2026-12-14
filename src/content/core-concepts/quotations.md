---
title: Base and Validated quotations
nav: Quotations
description: How quotations are calculated, the two tiers, and how acceptance works.
---

Each journey has **one quotation**, which moves through three statuses:
**draft** → **sent** → **accepted**. You only ever see it once it is sent.

## Prices are calculated, never typed

The quotation is calculated from the **synced scan's** object counts — the
same inventory you saw on the send step — priced from a price book. Money is
carried in whole cents end to end. The book is dynamic: the team edits seed
prices, and editing a price changes the **next** draft only — a quotation
that has been issued never moves.

## The two tiers

Every quotation is sent with **both** options, calculated from the same
breakdown:

| Tier | What it is |
|------|------------|
| **Base** | Every line at its base price — the migration work itself |
| **Validated** | The same breakdown with every line tripled — adds the verification pass on top of the base work |

The draft **snapshots** its numbers — the line items, both totals and the
price version — at draft time. While it is still a draft, the team can
recompute it from the latest synced scan or store an edited breakdown with a
note. A **sent or accepted** quotation can never be recomputed.

## How acceptance works

1. The team sends the draft with **both** option totals and the full
   breakdown. Nothing is charged yet and no option is pre-picked.
2. The quote step shows two selectable cards — **Base** and **Validated** —
   with the option the team leaned toward badged **Suggested**.
3. As you switch between the cards, a live line shows **"You will be charged
   $X."** for the current selection.
4. **Accept quote** records the chosen tier, its stored total, and the
   option you did not choose — together.

> **Important:** The platform accepts an accepted amount only when it equals
> the stored total of the option you chose. The two stored options are the
> only amounts that can be charged.

The step completes when the quote is **accepted** — a quote that is merely
sent does not complete it.

## If the scope changes

While the quotation is only a draft (staff-side), the team can recompute it
from a newer scan. Once it is sent, the two options you see are fixed; a
materially different scope means a fresh draft.

> **Note:** Older, hand-typed quotations predate the calculated engine.
> Those can be re-issued by the team as a fresh calculated draft — only
> those.
