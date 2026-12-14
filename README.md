# BI Migrations — Documentation website

The documentation site for **BI Migrations** (bimigrations.com). Built as a
fast, self-contained Vite + React + TypeScript single-page app with hash
routing, so deep links work on any static host without server configuration.

**Status: live on GitHub Pages at https://bimigrations.github.io/documents/ —
deploys automatically on every push to `main` via the GitHub Actions workflow
in `.github/workflows/deploy-pages.yml`. Source:
https://github.com/BIMigrations/documents (branch `main`).**

## Quick start

```bash
npm install          # once
npm run dev          # dev server on http://localhost:4173/documents/
npm run build        # typecheck + production build into dist/
npm run preview      # serve the production build on http://localhost:4174/documents/
npm run test:e2e     # Playwright suite (32 tests; starts its own dev server)
npm run screenshots  # capture evidence screenshots into screenshots/
```

The local URLs include the `/documents/` base because `vite.config.ts` sets
`base: '/documents/'` to match the GitHub Pages project-site path — local
dev/preview mirror the production URLs exactly.

The Playwright run needs its Chromium build once: `npx playwright install chromium`.

## Structure

```
index.html                 entry document
src/
  main.tsx                 bootstrap (HashRouter)
  App.tsx                  routes + layout shell + search state
  styles.css               the whole theme (design tokens at the top)
  lib/
    md.ts                  tiny zero-dependency markdown parser
    content.ts             loads content/**/*.md, page registry, order, TOC
    search.ts              client-side search index + scoring + snippets
  components/
    TopNav.tsx             brand, primary links, search button, burger
    Sidebar.tsx            grouped docs navigation (+ mobile drawer)
    OnThisPage.tsx         right-hand table of contents with scroll tracking
    SearchDialog.tsx       search modal (keyboard: /, arrows, Enter, Esc)
    MarkdownView.tsx       renders parsed blocks (headings, callouts, tables…)
  pages/
    Home.tsx               documentation landing
    DocPage.tsx            generic documentation page (breadcrumb, pager, TOC)
    NotFound.tsx           404
  content/
    get-started/*.md       7 pages
    core-concepts/*.md     9 pages
tests/docs.spec.ts         Playwright suite
scripts/capture-screenshots.mjs
docs-content-notes.md      factual source notes gathered from the dashboard code
```

## Writing content

Each page is a markdown file with a small frontmatter header:

```md
---
title: Full page title
nav: Sidebar label
description: One-sentence lede shown under the title.
---

## First section
Body text with **bold**, `code`, [links](#/get-started/quickstart),
lists, tables and callouts:

> **Note:** Callout text.
```

Add the file under `src/content/get-started/` or `src/content/core-concepts/`
and register its slug in `SECTION_ORDER` in `src/lib/content.ts` (the build
warns if a page is missing from the order or vice versa). Supported markdown:
`##`/`###`/`####` headings, paragraphs, bullet/ordered lists, pipe tables,
fenced code blocks, `---` rules, callouts (`> **Note:**` / `**Tip:**` /
`**Important:**` / `**Warning:**`), and inline bold/emphasis/code/links.
Internal links use `#/section/slug` targets.

## Content facts

All product statements come from `docs-content-notes.md`, which was gathered
by inspecting the real dashboard codebase. Do not invent features: where a
capability is a placeholder (the Migration / Prove it / Hand over rail steps)
the docs say so explicitly.
