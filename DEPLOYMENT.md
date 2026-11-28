# Deployment

Run `npm ci` and `npm run build`. Vercel builds the Vite frontend and serves `api/contact.js` as a Node.js function at `/api/contact`. The existing production domain is `shubham-premium-portfolio.vercel.app`.

In the Vercel project, set the Production environment variables `SMTP_USER` (the sending Gmail account) and `SMTP_PASS` (its Google app password). Redeploy after changing either variable. The contact form emails the existing portfolio address and uses the visitor’s email as the reply address. Run an actual delivery test and check the inbox before promoting a new deployment. To test delivery on a preview deployment, configure both variables for Preview as well.

For local testing, build first and run `npm run server`. The local server serves the built frontend and uses the same contact handler. Export the SMTP variables before starting it to test Gmail delivery.
