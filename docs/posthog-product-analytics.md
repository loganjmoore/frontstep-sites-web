# Front Step Sites product analytics

This change is local to the marketing worktree. No account access, commits,
pushes, deployments, or live event delivery were performed.

## Assets and generation

- `moore-product-analytics.js`: verbatim copy of the supplied shared client.
- `assets/product-analytics.js`: portal signup CTA and homepage flag consumers.
- All 490 HTML documents load both assets after `posthog-web.js`.
- Blog, help, and trade landing generators preserve the tags. The demo generator
  inherits them from `plumber/index.html`.
- Existing PostHog configuration already specifies `frontstepsites.com`, its
  `www` and `app` hosts, and `frontstep_analytics_consent`; no override is needed.
- `posthog-web.js` is unchanged.

## Events and account boundary

| Event | Successful client action |
| --- | --- |
| `page_view` | Shared client loads a public page with analytics allowed |
| `signup_started` | Click to `https://app.frontstepsites.com/get-started`; shared client also handles signup/register URLs |
| `feature_used`, `annual_cost_calculator` | Valid annual-cost comparison displayed |
| `feature_used`, `website_starter` / `website_brief` | Local resource generated and displayed |
| `feature_used`, `site_plan_builder` | Blog starter plan generated and displayed |

Only enumerated feature/source properties are added; no entered values are sent
by these hooks. Existing resource events remain separate legacy measurements.
The supplied client maps `lead_submitted` to `first_key_action` with
`action: lead_form`; no duplicate hook is added. This site has demo forms and
mailto inquiries, not a confirmed lead submission API.

Signup/login/logout, card setup, trials, subscription conversion, cancellation,
and checkout abandonment belong to `app.frontstepsites.com` in the separate
portal repository. There are no corresponding success handlers or identify/reset
hooks here. No success events are inferred from links or help-page visits.

## Experiment configuration required in PostHog

These are client consumers, not remotely activated experiments. Configure each
multivariate flag with `control` 50% and `test` 50% for eligible new prospects.
Existing merchant exclusion must be configured using the portal's account
properties; this anonymous marketing site has no authenticated merchant state.

| Flag | Control | Test |
| --- | --- | --- |
| `frontstep_pricing_layout` | Existing homepage pricing section | Introduction above two wider plan cards on desktop |
| `frontstep_hero_headline` | Existing headline | Your Website, Handled. Focus on Your Business. Just $99/Year |

There is no standalone pricing page here; `/pricing` is in the portal. Both
variants use the same pricing nodes, plan content, prices, and destinations.
Mobile retains the current stacked layout. Missing, unknown or disabled flags
preserve control. No in-house hero experiment was found in this checkout.
Card-placement and onboarding flags are not implemented in this repository.

## Privacy and verification

The analytics sections in `privacy/index.html` and `posthog-privacy.html` now
describe product events, autocapture, campaign/referrer attribution, masked-input
replay, and account ID/email association after portal signup or login. Existing
consent and withdrawal instructions remain.

Copy restriction follow-up: `analytics-consent.js` still uses its existing
anonymous-only/no-replay description. It was not changed because the task forbids
copy changes outside the tested headline/layout and the two privacy pages. That
banner description needs approval to match the new replay/account behavior before
deployment.

All four generators completed. An unrelated pre-existing generator drift in the
lawn-care landing page title was reverted in the output to preserve existing copy.
Unit and browser validation commands:

```sh
node --test tests/posthog/*.test.mjs tests/seo/*.test.mjs
# Install the browser-only test dependency locally if it is not already available:
npm install --prefix .analytics-validation --no-save --no-package-lock playwright-core
NODE_PATH="$PWD/.analytics-validation/node_modules" node tests/posthog/product-analytics.browser.cjs
```

The browser harness serves synthetic configuration, intercepts the SDK and blocks
all other external requests. It checks desktop/mobile control/test, identical
plans, signup counts, calculator success and consent behavior. Execution is
currently blocked: installed Chrome exits with SIGABRT during launch, and the
computer-use browser host is unavailable. No rendered visual pass is claimed.
The design detector's findings concern incumbent homepage styles, preserved by
the existing design contract.

Result: all 89 unit tests passed; all four build scripts succeeded. Browser and
rendered design validation remain blocked by the local runtime, as described above.
