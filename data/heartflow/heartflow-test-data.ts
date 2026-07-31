/**
 * Centralized test data for Heartflow public surfaces — single source of truth.
 *
 * Covers:
 *   - https://www.heartflow.com   (marketing + product site)
 *   - https://finder.heartflow.com (Physician Finder, embedded iframe)
 *   - https://app.heartflow.net   (clinical portal — unauthenticated surface only)
 *
 * All URLs are absolute. The heartflow playwright.config.ts project sets
 * baseURL: 'https://www.heartflow.com', so paths like '/finder/' resolve
 * correctly when using page.goto('/finder/').
 */
export const HeartflowTestData = {
  /** Absolute URLs for pages outside the baseURL (portal, finder subdomain) */
  urls: {
    base: 'https://www.heartflow.com',
    finder: '/finder/',
    portal: 'https://app.heartflow.net',
    portalDashboard: 'https://app.heartflow.net/dashboard',
    ffrct: '/heartflow-ffrct-analysis/',
    plaque: '/heartflow-plaque-analysis/',
    roadmap: '/heartflow-cardiovascular-disease-management/',
    clinicalEvidence: '/clinical-evidence/',
    careers: '/careers/',
    contact: '/contact/',
  },

  /** Regex patterns for URL assertions */
  urlPatterns: {
    portal: /app\.heartflow\.net/,
    finder: /finder/,
    ffrct: /ffrct/,
    plaque: /plaque/,
    roadmap: /cardiovascular-disease-management/,
    https: /^https:\/\//,
  },

  /** UI text and heading constants */
  ui: {
    siteTitle: /heartflow/i,
    finderHeading: /find a physician/i,
    loginButtonText: /login/i,
    portalDomain: 'app.heartflow.net',
    supportEmail: /support@heartflow\.com/i,
    isoText: /iso 13485/i,
    copyrightPattern: /heartflow/i,
  },

  /** Product definitions — used to parameterise navigation + visual tests */
  products: {
    ffrct: {
      slug: 'ffrct',
      keyword: /FFRCT/i,
      path: '/heartflow-ffrct-analysis/',
    },
    plaque: {
      slug: 'plaque',
      keyword: /plaque/i,
      path: '/heartflow-plaque-analysis/',
    },
    roadmap: {
      slug: 'roadmap',
      keyword: /roadmap|cardiovascular/i,
      path: '/heartflow-cardiovascular-disease-management/',
    },
  } as const,

  /** Primary nav link labels expected in the global nav */
  expectedNavLinks: ['Products', 'Clinical Evidence', 'Find a Physician', 'About', 'Contact'],

  /** Footer links expected on the marketing site */
  expectedFooterLinks: ['Privacy Policy', 'Terms of Use'],

  /** Sample search locations for Physician Finder */
  searchLocations: ['New York, NY', 'San Francisco, CA', 'Chicago, IL'],

  /** Performance budgets */
  perf: {
    homepageLoadMs: 5_000,
    portalLoadMs: 10_000,
  },

  /** Timeout constants */
  timeouts: {
    short: 5_000,
    medium: 15_000,
    long: 30_000,
    iframeLoad: 20_000,
  },
} as const;
