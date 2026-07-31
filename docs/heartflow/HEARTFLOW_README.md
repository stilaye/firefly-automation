# Heartflow Test Coverage — firefly-automation Integration

**Author:** Swapnil Tilaye  
**Added:** 2026-07-29  
**Project name in Playwright config:** `heartflow`

---

## Overview

This module adds end-to-end test coverage for **Heartflow's public web surfaces** to the `firefly-automation` framework, following the same patterns established for Abbott (`tests/abbott/`).

### Surfaces covered

| Surface | URL | Notes |
|---|---|---|
| Marketing site | `https://www.heartflow.com` | Fully public |
| Physician Finder | `https://www.heartflow.com/finder/` | Embedded iframe from `finder.heartflow.com` |
| Clinical portal (unauthenticated only) | `https://app.heartflow.net` | Login page + redirect behaviour — no credentials used |

> **Why not the full clinical portal?**  
> `app.heartflow.net` is a regulated SaMD product under ISO 13485 / IEC 62304. Testing authenticated flows requires credentials issued through official channels. This module covers only the unauthenticated surface and validates portal reachability + auth redirect behaviour.

---

## Directory layout

```
data/heartflow/
├── heartflow-test-data.ts      ← All URLs, patterns, text constants, timeouts
└── heartflow-tags.ts           ← Type-safe tag constants

ui/components/heartflow/
├── heartflow-nav.component.ts  ← Global nav (Login CTA, product links, Find a Physician)
└── heartflow-footer.component.ts ← Footer (Privacy Policy, Terms of Use, copyright)

ui/pages/heartflow/
├── heartflow-home.page.ts      ← Homepage — extends BasePage, composes nav + footer
├── heartflow-product.page.ts   ← Product pages (parameterised by slug: ffrct | plaque | roadmap)
├── heartflow-finder.page.ts    ← Physician Finder + iframe FrameLocator
└── heartflow-login.page.ts     ← Clinical portal unauthenticated surface

tests/heartflow/
├── homepage.smoke.spec.ts          ← Page title, H1, Login CTA, nav, footer, perf, HTTPS
├── navigation.regression.spec.ts   ← All 3 product pages, HTTPS enforcement, redirects
├── finder.regression.spec.ts       ← Finder page, iframe DOM, subdomain, cross-origin graceful skip
├── auth.regression.spec.ts         ← Portal reachability, redirect, form presence, Login CTA round-trip
└── visual.regression.spec.ts       ← Homepage/nav/footer/product page baselines + canvas pattern
```

---

## Architecture — how this fits the framework

This module uses the same 7-layer architecture as the rest of `firefly-automation`. Nothing in the core was changed — these files are additive.

```
tests/heartflow/*.spec.ts
    └── imports { test, expect } from @fixtures/browser.fixture  ← same merged fixture as Firefly + Abbott
         └── page objects from @ui/pages/heartflow/
              └── extends BasePage                               ← shared goto(), waitForElement(), assertUrl()
                   └── composes components from @ui/components/heartflow/
                        └── extends BaseComponent                ← shared waitForElement(), verifyVisible()
         └── test data from @data/heartflow/heartflow-test-data
         └── tags from @data/heartflow/heartflow-tags
         └── compareScreenshot(), waitForPageReady() from @utils/visual.helper  ← same as Abbott visual tests
```

---

## Running tests

```bash
# All Heartflow tests
npx playwright test --project=heartflow

# Smoke only (fast, ~15s)
npx playwright test --project=heartflow --grep "@hf-smoke"

# Auth surface tests
npx playwright test --project=heartflow --grep "@hf-auth"

# Visual regression only
npx playwright test --project=heartflow --grep "@hf-visual"

# Specific spec file
npx playwright test --project=heartflow tests/heartflow/homepage.smoke.spec.ts

# Generate visual baselines (first time)
npx playwright test --project=heartflow --grep "@hf-visual" --update-snapshots

# Run headed for debugging
npx playwright test --project=heartflow --headed

# Show report after run
npx playwright show-report
```

---

## Tags reference

| Tag | CLI grep | Description |
|---|---|---|
| `@heartflow` | `--grep "@heartflow"` | All Heartflow tests |
| `@hf-smoke` | `--grep "@hf-smoke"` | Homepage + auth portal smoke |
| `@hf-navigation` | `--grep "@hf-navigation"` | Product page + redirect tests |
| `@hf-finder` | `--grep "@hf-finder"` | Physician Finder + iframe |
| `@hf-auth` | `--grep "@hf-auth"` | Clinical portal unauthenticated surface |
| `@hf-visual` | `--grep "@hf-visual"` | Visual regression baselines |
| `@hf-performance` | `--grep "@hf-performance"` | Perf budget assertions |
| `@hf-redirect` | `--grep "@hf-redirect"` | HTTPS + redirect enforcement |
| `@hf-iframe` | `--grep "@hf-iframe"` | iframe interaction tests |
| `@hf-security` | `--grep "@hf-security"` | Negative / security tests |

---

## Key design decisions

**Role-based locators throughout.** Heartflow uses dynamic CSS class names (common in React/Next.js). Every locator uses `getByRole()`, `getByText()`, or `getByRole()` — never class selectors. This makes the suite resilient to CSS refactors.

**Parameterised product page tests.** `HeartflowProductPage` takes a slug (`'ffrct' | 'plaque' | 'roadmap'`) and derives URL and keyword from `HeartflowTestData.products`. Adding a new product is one line in `heartflow-test-data.ts`.

**Graceful iframe skip.** `HeartflowFinderPage.tryInteractWithIframeContent()` catches cross-origin errors and returns false rather than failing the suite. Structural tests (iframe attached, subdomain reachable) still run and validate availability.

**iframe as WebGL analogy.** The Physician Finder iframe pattern is the same `FrameLocator` technique needed for the clinical 3D FFRCT viewer. The visual regression canvas demo in `visual.regression.spec.ts` shows the extension point explicitly.

**Visual threshold: 0.02 (2%).** Appropriate for a marketing site with font anti-aliasing and banner animation. For the clinical 3D viewer, tighten to 0.005 — FFRCT colour overlays carry diagnostic meaning.

**No auth, ever.** `HeartflowLoginPage` asserts only on the unauthenticated login surface. There are no credentials in this module. Auth for the full clinical suite belongs in a `storageState`-based fixture with CI secrets.

---

## Extension points — clinical UI (when credentials are available)

Once Heartflow provides a test-environment service account, the next coverage layer would be:

1. **Auth fixture** — `playwright/global.setup.ts` logs in once, saves `auth.json` via `storageState`, all clinical tests reuse it
2. **Case submission flow** — submit a test CCTA case, assert it appears in the work queue
3. **FFRCT result delivery** — poll for analysis completion, assert 3D model renders (WebGL canvas present, non-blank)
4. **WebGL visual regression** — clip the `<canvas>` element, diff against golden baseline at 0.005 threshold
5. **Golden dataset regression** — parameterised suite over reference CCTA cases, assert FFRCT output within diagnostic tolerance
6. **Ketryx traceability** — tag each test with requirement IDs for ISO 13485 audit evidence
