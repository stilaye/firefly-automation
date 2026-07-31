# Heartflow Tests — Operational Runbook

**Project:** `heartflow` in `playwright.config.ts`  
**Scope:** Public web surfaces — `www.heartflow.com`, `finder.heartflow.com`, `app.heartflow.net` (unauthenticated only)

---

## Day-to-day operations

### Run the full suite

```bash
npx playwright test --project=heartflow
```

### Run only smoke tests (fastest gate, ~15–30s)

```bash
npx playwright test --project=heartflow --grep "@hf-smoke"
```

### Run a single spec

```bash
npx playwright test --project=heartflow tests/heartflow/auth.regression.spec.ts
```

### Debug a failing test headed

```bash
npx playwright test --project=heartflow --headed --grep "@hf-auth"
```

### Open trace viewer after a failure

```bash
npx playwright show-report
# or, for a specific trace:
npx playwright show-trace test-results/<test-name>/trace.zip
```

---

## Visual regression

### Generate baselines (first time, or after intentional UI change)

```bash
npx playwright test --project=heartflow --grep "@hf-visual" --update-snapshots
```

Baseline images are committed to the repo under `tests/heartflow/visual.regression.spec.ts-snapshots/`.

### Update a single baseline

```bash
npx playwright test --project=heartflow \
  --grep "homepage above-the-fold" \
  --update-snapshots
```

### Triage a visual diff failure

1. Run the suite — it will output a diff image path in the failure message
2. Open `npx playwright show-report` → click the failing test → view the **Expected / Actual / Diff** tabs
3. If the change is intentional (redesign, copy update): update the baseline (`--update-snapshots`), commit the new snapshot, get it reviewed
4. If the change is unintentional: investigate what changed in the deployment and file a bug

### Threshold guidance

| Test surface | `maxDiffPixelRatio` | Reason |
|---|---|---|
| Marketing pages (current) | `0.02` | Font anti-aliasing, banner transitions |
| Clinical 3D FFRCT viewer (future) | `≤ 0.005` | Colour-coded overlays are diagnostic — pixel-accurate |

---

## Adding a new product page

1. Add an entry to `data/heartflow/heartflow-test-data.ts` under `products`:
   ```typescript
   myProduct: {
     slug: 'my-product',
     keyword: /my-product keyword/i,
     path: '/heartflow-my-product/',
   },
   ```
2. The parameterised tests in `navigation.regression.spec.ts` and `visual.regression.spec.ts` pick it up automatically — add the slug to the `PRODUCT_SLUGS` / `VISUAL_PRODUCTS` arrays at the top of each file.
3. Generate the visual baseline: `npx playwright test --project=heartflow --grep "my-product" --update-snapshots`

---

## Adding a new test

Follow the Abbott pattern exactly:

```typescript
import { test, expect } from '@fixtures/browser.fixture';        // ← NOT @playwright/test
import { HeartflowHomePage } from '@ui/pages/heartflow/heartflow-home.page';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

test('my new test', { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] }, async ({ page }) => {
  const home = new HeartflowHomePage(page);
  await home.open();
  // assertions here
});
```

Key rules:
- Always import `test` from `@fixtures/browser.fixture`, not `@playwright/test`
- Always tag with at least `HeartflowTags.heartflow` + one specific tag
- Use page object methods — no raw `page.locator()` calls in spec files
- Use `HeartflowTestData` constants — no hardcoded strings or URLs in tests

---

## Triage guide

### `app.heartflow.net is reachable` fails

The clinical portal returned 5xx or is unreachable.

- Check `https://app.heartflow.net` in a browser manually
- If it's a production outage: this is a P0 — notify the on-call team
- If it's a network/CI issue: re-run once; if persistent, check CI network egress rules

### `iframe is attached to the DOM` fails

The Physician Finder iframe is not loading.

- Visit `https://www.heartflow.com/finder/` manually
- Check if `finder.heartflow.com` subdomain is reachable: `curl -I https://finder.heartflow.com`
- The iframe `src` attribute may have changed — inspect the DOM and update the locator in `HeartflowFinderPage`

### `FFRCT product page loads` fails

- Visit `https://www.heartflow.com/heartflow-ffrct-analysis/` manually
- The URL slug may have changed — update `HeartflowTestData.products.ffrct.path`
- The page heading locator may have changed — update `HeartflowProductPage.pageHeading`

### `Login link points to app.heartflow.net` fails

The Login CTA `href` on the marketing homepage no longer contains `app.heartflow.net`.

- Inspect the Login button on `heartflow.com` — retrieve the actual `href`
- Update `HeartflowTestData.ui.portalDomain` if the portal domain changed
- If the domain changed across environments, coordinate with Heartflow infra

### `homepage above-the-fold matches baseline` fails (visual)

See the visual regression triage section above.

### `Cross-origin iframe access blocked` (not a failure — skip)

`finder.regression.spec.ts` gracefully skips iframe content interaction when cross-origin policy blocks it. This is expected behaviour in some CI environments. The structural tests (iframe attached, subdomain reachable) still run and validate availability. No action needed.

---

## Locator maintenance

Heartflow's site uses dynamic CSS classes (React / Next.js). If a locator breaks:

1. Open the page in a browser with DevTools
2. Find the element using the Playwright inspector: `npx playwright codegen https://www.heartflow.com`
3. Prefer role-based selectors: `getByRole('link', { name: ... })`, `getByRole('heading')`, `getByText()`
4. Never use class selectors (`.hf-xyz-123`) — they change on every deploy
5. Update the locator in the relevant page object (`ui/pages/heartflow/`) — not in the spec file

---

## Environment & configuration

| Variable | Purpose | Default |
|---|---|---|
| `BASE_URL` | Unused for Heartflow — `baseURL` is set per-project in `playwright.config.ts` | N/A |
| `CI` | Set by CI runner — enables retries (2) and sequential workers | unset locally |
| `SLACK_WEBHOOK_URL` | Slack reporter for failure notifications | Optional |

No `.env` variables are required for Heartflow tests — all URLs are hardcoded in `HeartflowTestData` since there is no authenticated session to protect.

---

## Extending to the clinical portal (authenticated)

When Heartflow provides a test-environment service account, the auth setup follows the same `storageState` pattern used by the Firefly suite:

1. Create `playwright/heartflow.auth.setup.ts` — logs in once, saves `auth.json`
2. Add a `setup` project dependency in `playwright.config.ts`:
   ```typescript
   {
     name: 'heartflow-setup',
     testMatch: /heartflow\.auth\.setup/,
     use: { baseURL: 'https://app.heartflow.net' },
   },
   {
     name: 'heartflow-clinical',
     testMatch: /heartflow\/clinical\/.*/,
     dependencies: ['heartflow-setup'],
     use: {
       ...devices['Desktop Chrome'],
       baseURL: 'https://app.heartflow.net',
       storageState: 'playwright/.auth/heartflow.json',
     },
   },
   ```
3. Store credentials in CI secrets (`HEARTFLOW_USERNAME`, `HEARTFLOW_PASSWORD`) — never in `.env` files
4. Create `tests/heartflow/clinical/` for authenticated test specs

> The `storageState` approach means login runs once per CI run, not once per test — keeping suite time flat as coverage grows.
