# Portfolio 3.0 deployment and maintenance

The existing Vercel production domain is `shubham-premium-portfolio.vercel.app`. Portfolio 2.0 recovery commit is `a3dafd776f4d933d4cbd997f23bed43f2cd2da41`. Its known-good Vercel deployment is `dpl_AJ5dBXVZDtJkzWnyo8oAp6tKg2E8`.

## Release modes

- Recruitment is the default when the flags are absent or set to `personal`. It hides service promotions, quote controls, and Business WhatsApp. The contact API rejects business and freelance enquiry categories. Personal WhatsApp and recruitment email remain available.
- Business is available in source. On commercially permitted infrastructure only, use `VITE_BUSINESS_MODE=commercial` at build time and `PORTFOLIO_BUSINESS_MODE=commercial` in the server environment. Keep both values aligned.
- The services published in business mode are grounded in the portfolio and project source. E-commerce implementation and standalone workflow automation are withheld until work supporting those offers is verified.

## Build and validation

Use Node.js 22, then `npm ci`, `npm test`, `npm run build`, and `npm run server`. Run `npm audit` during dependency maintenance. The Vite build creates static English, Marathi and Hindi home and résumé pages with canonical and alternative tags. The worker precaches the public app shell and uses network-first navigation. It bypasses all API and owner requests. Activate only after every asset in the updated shell has cached successfully.

The searchable English PDF and social assets can be regenerated with `python scripts/generate-brand-assets.py` from the repository root using Pillow, ReportLab, and DejaVu fonts. The portrait JPEG is kept byte-for-byte. The scholarship preview is a browser capture of the public repository's landing page. The AthleteIQ preview is the sign-in screen linked from its README. CodeShare has architecture and source links but no verified screenshot. The public portfolio contains no unverified production demo links.

## Notifications, GitHub, and analytics

- Preserve existing encrypted `SMTP_USER` and `SMTP_PASS`. The contact API validates allowed categories and message sizes, checks the request origin, uses a honeypot and instance-level throttling, and returns success only after Gmail SMTP accepts delivery. Send a labelled test from the live form and confirm the inbox before closing a release.
- GitHub uses public REST endpoints through `/api/github` with a bounded repository sample, 10-minute caching, and a degraded state. It shows public events, which are distinct from a contribution calendar. `GITHUB_PUBLIC_TOKEN` is optional and must remain server-side.
- Private analytics are unavailable when unconfigured, and the public site does not collect visitor metrics by default. To enable within a verified free quota, create an Upstash Redis Free database without upgrading billing and add `ANALYTICS_REDIS_URL`, `ANALYTICS_REDIS_TOKEN`, and a unique, randomly generated `ANALYTICS_OWNER_KEY` (minimum 24 characters) directly as sensitive Vercel Production settings. Redeploy. Authenticate at `/owner/analytics` with username `owner`. Check the dashboard in a separate owner browser session and close it after use. Verify that anonymous requests get 401. Use a fresh browser profile to test opt-in and opt-out. The storage keeps daily aggregates and HyperLogLog sketches for up to 95 days, with a 30-day owner view. It stores no raw IP, raw referrer, user-agent string, or form content. If quotas are exhausted, contact delivery and navigation remain independent. Rotate the owner key if it is exposed.
- The local Ask SJ assistant and terminal are deterministic, allowlisted and dependency-free. There is no generative API or runtime execution of user input.

## Free hosting assessment

Netlify's disclosed Free plan permits commercial deployment under its credit hard cap. An evaluation should use private previews first, with Netlify Functions adapters for GitHub and owner analytics. Native Netlify Forms notifications can deliver to a Gmail inbox after recipient confirmation. They differ from Gmail SMTP acceptance semantics. If Gmail must send the message itself, run a private SMTP test or use Google's OAuth-authorized Gmail API. Keep secrets in the new provider's settings. The current Vercel URL is tied to Vercel, and a migration would require approval and a different URL or a separately controlled domain.

## Rollback

If production breaks, open the existing Vercel project, look up the previous verified production deployment, and roll back to it. For a recruitment-only rollback, select a verified recruitment deployment if one exists. The older Portfolio 2.0 release includes business contact links. On personal hosting, use that revision as a code recovery point and remove the business links before deploying it. Preserve Git history using a reviewed revert commit. Confirm domain, Gmail delivery, mobile navigation, and the service worker cache version after rollback.
