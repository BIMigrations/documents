---
title: NDA and confidentiality
nav: NDA & confidentiality
description: The two signing events — the per-person confidentiality confirmation and the mutual NDA — and how signing works.
---

Confidentiality is handled in writing, twice, per journey. The two events are
distinct and both matter.

## Event 1 — Confirm confidentiality (step 3)

Each team member **confirms the current confidentiality agreement version**
for the journey. This confirmation is per person and per document version,
and it unlocks the scan and quote stages. Once you have confirmed, the
describe step locks — the journey's description is settled at the first
signing event.

## Event 2 — Accept and sign (step 7)

The **mutual non-disclosure agreement** is a document signed by both parties:

- **you** sign it, and
- the **company** counter-signs it (a real signing action by the
  BI Migrations team — never a pre-seeded record).

**Fully signed** means both signatures are on the latest document. That is
what completes step 7 and unlocks **Connect BIM Control** — the lock markers
name the missing signature while either is absent.

## How you sign

Three signature options are offered, in this order:

1. **Full name** — a script rendering of your full name.
2. **Initials** — auto-rendered from your initials.
3. **Draw** — a hand-drawn signature pad, captured as a transparent PNG.

The confirmed step deliberately shows no signature preview on screen; the
record and the PDF carry the signature.

## The PDF

Once **both** signatures exist, the agreement PDF is generated server-side:

- it is **immutable** and self-healing (a stale PDF regenerates);
- it requires both signatures — it cannot be produced half-signed;
- it is delivered through a **short-lived signed URL**.

## Evidence and immutability

Signature and confirmation records are protected against tampering:

- the server captures the **timestamp** and the **requester IP**;
- every record stores the **SHA-256 of the document** it signed, and the
  document body is hash-verified before every PDF render;
- the records cannot be edited or deleted through the client.

## What the agreement covers

The agreement text covers the purpose, confidential information, scan-data
ownership — the output belongs to the customer, and scan data is deleted
within twelve months after the project closes unless agreed otherwise — the
term, and e-signature evidence. Governing law: **England and Wales**.

> **Note:** Both signing events are **per journey**. Signing one journey's
> agreement does not sign another journey's.
