/**
 * Type-safe tag constants for Heartflow tests.
 *
 * Usage in tests:
 *   test('loads homepage', { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] }, async () => { ... });
 *
 * Usage from CLI:
 *   npx playwright test --project=heartflow --grep "@heartflow"
 *   npx playwright test --project=heartflow --grep "@hf-visual"
 *   npx playwright test --project=heartflow --grep "@hf-smoke"
 */
export const HeartflowTags = {
  /** All Heartflow tests */
  heartflow: '@heartflow',
  /** Homepage smoke checks */
  smoke: '@hf-smoke',
  /** Product page navigation */
  navigation: '@hf-navigation',
  /** Physician Finder + iframe tests */
  finder: '@hf-finder',
  /** Clinical portal unauthenticated surface */
  auth: '@hf-auth',
  /** Visual regression baselines */
  visual: '@hf-visual',
  /** Performance budget assertions */
  performance: '@hf-performance',
  /** Redirect and HTTPS enforcement */
  redirect: '@hf-redirect',
  /** iFrame interaction tests */
  iframe: '@hf-iframe',
  /** Security / negative tests */
  security: '@hf-security',
} as const;

export type HeartflowTag = (typeof HeartflowTags)[keyof typeof HeartflowTags];
