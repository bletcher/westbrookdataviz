# WestBrook DataViz

Interactive data visualization portfolio built with [Eleventy](https://www.11ty.dev/).

**Live Site:** [westbrookdataviz.org](https://westbrookdataviz.org)

The landing site is a portfolio that links out to the individual data apps
(Observable notebooks, USGS EcoSheds apps, and other hosted apps). Those apps
are deployed separately into their own subdirectories of the same S3 bucket
(e.g. `/pit-data`, `/events`, `/set-list-drums`).

## Project Structure

```
westbrookdataviz/
├── src/
│   ├── _data/
│   │   ├── config.js         # Centralized configuration (URLs, social, categories)
│   │   └── cases.js          # The projects on the home page
│   ├── _includes/
│   │   ├── layout.njk        # Page shell: SEO/OG meta, fonts, analytics
│   │   ├── header.njk        # Navigation + skip link
│   │   ├── footer.njk        # Footer (social links from config)
│   │   └── card.njk          # Project card
│   ├── js/
│   │   └── site.js           # Filtering, image loading states, click tracking
│   ├── data/
│   │   ├── css/
│   │   │   ├── base.css            # Base element styles
│   │   │   ├── variables.css       # CSS custom properties + dark mode
│   │   │   ├── layout.css          # Grid, containers, skip link
│   │   │   ├── responsive.css      # Media queries
│   │   │   ├── components/
│   │   │   │   ├── nav.css         # Navigation styles
│   │   │   │   ├── cards.css       # Card styles
│   │   │   │   └── footer.css      # Footer styles
│   │   │   └── pages/
│   │   │       ├── about.css       # About page styles
│   │   │       └── contact.css     # Contact page styles
│   │   ├── custom.css        # Main CSS (imports all modules)
│   │   └── *.webp / *.jpg    # Card images and assets
│   ├── favicon.svg           # Hand-authored brand favicon (source of truth)
│   ├── index.njk             # Home page
│   ├── about.njk             # About page
│   ├── contact.njk           # Contact page
│   └── 404.njk               # Custom 404 page
├── static/                   # Files copied verbatim to the dist/ root
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── og-image.png          # Social share card (generated)
│   └── apple-touch-icon.png  # iOS icon (generated)
├── scripts/
│   ├── analytics.mjs         # Prints Google Analytics reports
│   └── generate-assets.mjs   # Builds og-image.png + apple-touch-icon.png from favicon.svg
├── .github/workflows/
│   └── deploy.yml            # CI: build + deploy to S3 + invalidate CloudFront
├── dist/                     # Built files (generated)
├── eleventy.config.js        # Eleventy config (asset hashing, CSS bundling)
├── deploy.ps1                # Manual build + sync + invalidate
├── invalidate.ps1            # CloudFront cache invalidation
└── package.json              # Project configuration
```

## Development

### Prerequisites

- Node.js 22 or later (CI builds on Node 24)
- npm

### npm scripts

```bash
npm install            # Install dependencies
npm run dev            # Start the dev server with live reload
npm run build          # Build to dist/
npm run assets         # Regenerate og-image.png + apple-touch-icon.png (needs sharp)
npm run deploy         # Manual build + sync to S3 + invalidate CloudFront
npm run invalidate-cache  # Invalidate the CloudFront cache only
```

## Configuration

All external URLs and site settings are centralized in `src/_data/config.js`,
which every template can read as `config`:

```javascript
config.site.description          // Used for SEO / Open Graph meta tags
config.externalLinks.streamFlow  // Observable notebook URL
config.externalLinks.pitData     // WestBrook hosted app URL
config.social.github             // Footer social links
config.categories                // Drives the filter buttons (label + order)
config.analytics.googleAnalyticsId  // Single source for the GA tag
```

`src/_includes/layout.njk` uses it for the per-page SEO meta, Open Graph /
Twitter cards, favicon links, and the Google Analytics tag.

### Assets

Reference images, CSS, scripts and downloads with the `asset` filter, using
their path under `src/`:

```njk
<img src="{{ "data/events.webp" | asset }}">
```

It copies the file to `dist/_file/` under a content-hashed name and returns the
URL. A file that no page references is not published.

### Adding a New Case

1. Add the image to `src/data/` (use `.webp` for best performance).

2. Add the URL to `src/_data/config.js`:

```javascript
externalLinks: {
  // ... existing links ...
  newProject: "https://example.com/new-project"
}
```

3. Add the case to the list in `src/_data/cases.js`:

```javascript
{
  title: "New Project Title",
  category: "dataStory", // or "dataExplorer" or "music"
  image: "data/new_image.webp",
  color: "#94acdb", // card background
  description: "Description of the project.",
  url: externalLinks.newProject,
  updated: "2026-12-09" // optional; the latest date becomes the "Newest" hero card
}
```

## Branding assets

The favicon is hand-authored at `src/favicon.svg` (the source of truth).
The social share image (`og-image.png`) and `apple-touch-icon.png` are
generated from it with `sharp`:

```bash
npm run assets
```

This writes both PNGs into `static/`, which is copied to the `dist/` root at
build time. Commit the regenerated files. Re-run only when the branding
changes.

## Features

- **Responsive Design** - Works from 360px up
- **Category Filtering** - Filter projects by Data Stories, Data Explorers, or Music
- **SEO & Social** - Per-page meta description, Open Graph / Twitter cards, favicon, sitemap, robots.txt
- **Accessibility** - Skip-to-content link; project cards are real links (keyboard / middle-click / right-click friendly)
- **Custom 404** - Branded `404.html` served by S3 on unknown URLs
- **Analytics** - Google Analytics tracking for card clicks and filter usage
- **Modular CSS** - Organized stylesheets with dark-mode support

### Categories

- **Data Stories** - Interactive data visualization narratives
- **Data Explorers** - Tools for exploring datasets
- **Music** - Music-related visualizations and tools

## Deployment

The site is deployed to AWS S3 + CloudFront. The S3 bucket also hosts the
individual apps in their own subdirectories, so deploys of the landing site
**must never run a root-level `aws s3 sync --delete`** — it would wipe those
apps. Both deploy paths below scope their `--delete` to
hashed-asset prefixes that only the landing site owns, and sync root files
without `--delete`.

The build only writes `_file`. The scripts also list `_import`, `_node` and
`_observablehq`, which the earlier Observable Framework build used; they are
skipped when missing from `dist/`.

### Automatic (GitHub Actions)

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the
site, syncs it to S3 (app-safe scoping), and invalidates CloudFront. It can
also be run manually from the **Actions** tab (`workflow_dispatch`).

Required repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
| --- | --- |
| `AWS_ACCESS_KEY_ID` | IAM user key with bucket-wide write + `cloudfront:CreateInvalidation` |
| `AWS_SECRET_ACCESS_KEY` | matching secret key |
| `AWS_REGION` | `us-east-2` |
| `S3_BUCKET` | `westbrookdataviz.org` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `E3EX9JVKMSIGL9` |

### Manual

Requires the AWS CLI configured locally with credentials for the bucket and
distribution:

```bash
npm run deploy
```

`deploy.ps1` builds the site, syncs to S3 (same app-safe scoping), and
invalidates CloudFront. Run `npm run invalidate-cache` to invalidate only.

### AWS Infrastructure

- **S3 Bucket:** `westbrookdataviz.org` (static website hosting; error document `404.html`)
- **CloudFront:** distribution `E3EX9JVKMSIGL9` (CDN, region `us-east-2`)
- **Route53:** DNS management
- **ACM:** SSL/TLS certificate

### Cache Control

- Content-hashed assets (`_file`): 1 year, immutable
- HTML and root assets (images, robots.txt, sitemap.xml): `max-age=300`, must-revalidate

## Technologies

- [Eleventy](https://www.11ty.dev/) with Nunjucks templates
- HTML/CSS/JavaScript
- AWS S3 + CloudFront, deployed via GitHub Actions

## License

MIT License
