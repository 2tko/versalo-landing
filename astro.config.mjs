// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Public URL of the deployed page. It drives the canonical link and absolute Open Graph URLs.
 * Order: SITE_URL env var → Vercel production domain (set automatically by Vercel) → GitHub Pages.
 */
const siteUrl = new URL(
  process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/`
      : 'https://2tko.github.io/versalo-landing/'),
);

export default defineConfig({
  site: siteUrl.origin,
  base: siteUrl.pathname,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
  compressHTML: true,
});
