# Versalo landing page

Landing page for **Versalo**, a fictional SaaS app that translates Shopify stores into 30 languages in one click.

**Live:** https://2tko.github.io/versalo-landing/

## Tech stack

- [Astro 5](https://astro.build) with static site generation. The output is one HTML file with inlined CSS and JS.
- TypeScript (`astro/tsconfigs/strictest`).
- Plain CSS with design tokens (`src/styles/global.css`). No UI framework, no web fonts, no runtime dependencies.
- About 1 KB of vanilla TypeScript on the client, for the signup form only.
- Playwright for end-to-end tests.

## Project structure

```
src/
  layouts/BaseLayout.astro      <head>: SEO, Open Graph, canonical, favicon, dataLayer init
  pages/index.astro             page composition
  components/
    Header.astro  Hero.astro  HeroIllustration.astro (inline SVG)
    Benefits.astro  Pricing.astro  SignupForm.astro  Footer.astro  Logo.astro
  scripts/
    validation.ts               pure validation functions
    signup.ts                   form behaviour + analytics event
  styles/global.css             design tokens and base styles
  env.d.ts                      Window.dataLayer typing
public/                         favicon.svg, og-image.png
scripts/generate-og.mjs         renders og-image.png from SVG (sharp)
tests/landing.spec.ts           Playwright tests
.github/workflows/deploy.yml    test → build → deploy to GitHub Pages
```

## Getting started

Requires Node.js 18.20+ (20 or 22 recommended).

```bash
npm install
npm run dev        # http://localhost:4321/versalo-landing/
npm run build      # astro check (type check) + static build into dist/
npm run preview    # serve the production build
npm run og         # regenerate public/og-image.png
npm test           # Playwright tests (builds and serves the site itself)
```

## Configuring the public URL

The canonical link and the absolute Open Graph image URL come from the deployment URL, resolved at build time in `astro.config.mjs`:

1. `SITE_URL` env var, e.g. `SITE_URL=https://versalo.example.com/`
2. otherwise `VERCEL_PROJECT_PRODUCTION_URL` (Vercel sets it automatically)
3. otherwise `https://2tko.github.io/versalo-landing/`

The path part of the URL becomes Astro's `base`. A sub-path like `/versalo-landing/` works the same as a root domain.

## Deployment

### Vercel

1. Import the GitHub repository in Vercel. It detects the framework as Astro, with build command `npm run build` and output `dist`.
2. Deploy. The canonical and OG URLs automatically use the project's production domain. For a custom domain, set `SITE_URL` in the project's environment variables.

Or from the CLI: `npx vercel --prod`.

### GitHub Pages (current live site)

Every push to `main` runs `.github/workflows/deploy.yml`: Playwright tests → production build → deploy. The deploy is skipped if a test fails.

## Analytics

- `BaseLayout.astro` initialises `window.dataLayer = window.dataLayer || []` inline in `<head>`. Entries pushed before it (for example by a tag manager) are kept.
- After a valid submit, `src/scripts/signup.ts` runs exactly:
  ```js
  window.dataLayer.push({event: "generate_lead", plan: "starter"})
  ```
- The event is never sent for invalid submissions.
- It is sent at most once per page view: a submitted flag plus a disabled button guard against double clicks and repeated Enter presses.
- It contains no personal data (no name or email).
- No Google Tag Manager script is loaded. Install your own GTM container and it will read the existing `dataLayer`.

## Signup form

- Name: required, and whitespace-only is rejected.
- Email: required, must match `local@domain.tld` (no spaces, a dot in the domain, no empty labels), max 254 characters.
- Errors appear under the matching field. The field gets `aria-invalid`, and the error is linked with `aria-describedby` and announced through `role="alert"`. Focus moves to the first invalid field, and entered values are kept.
- On success the form is replaced by a success message (`role="status"`, receives focus). The page does not reload or navigate.
- There is no backend: this is a demo, so the data is not sent anywhere.

## Testing

`npm test` builds the site, serves it and runs 44 Playwright tests in two viewports, 390×844 mobile and 1440×900 desktop (43 pass, 1 desktop-only test is skipped on mobile):

- exact headline, a single `h1`, three benefits, Starter $19/month
- title, description, OG title/description/image (absolute URL, image actually loads), canonical, favicon, `lang`
- no console errors; every in-page anchor points to an existing section
- no horizontal overflow at 320, 390, 768, 1024 and 1440 px
- empty form, whitespace-only name, seven malformed emails: inline errors, focus, values kept, no analytics event
- errors clear when the field is fixed
- valid signup: success message, no navigation, existing `dataLayer` entries kept, exactly one `generate_lead` despite a double click plus a repeated submit, no personal data in `dataLayer`
- keyboard only: Tab between fields, submit with Enter, focus moves to the success message; the skip link is the first tab stop

## Performance

Lighthouse 12, mobile preset (simulated Moto G Power, slow 4G), production build, run locally:

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| 100 | 100 | 100 | 100 |

FCP 0.8 s · LCP 0.8 s · TBT 0–10 ms · CLS 0.

Re-check the live URL on [PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2F2tko.github.io%2Fversalo-landing%2F&form_factor=mobile). Scores vary a few points between runs.

## Known limitations

- The signup form does not send data anywhere (no backend, by design for this demo).
- No real Google Tag Manager or analytics container is installed. The event only lands in `window.dataLayer`.
- The email check is a pragmatic pattern, not full RFC 5322. The real check would be a confirmation email.
- English only. A real Versalo site would of course be translated.
