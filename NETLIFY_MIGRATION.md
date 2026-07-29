# Netlify Free migration

The Cloudflare Worker deployment builds successfully, but this application is
not a practical fit for the Workers Free CPU limit. The full Next.js and Clerk
server-rendering path exceeds that limit and returns Cloudflare error 1102.
Cloudflare should remain the authoritative DNS provider, while Netlify runs the
application.

## 1. Import the GitHub repository

1. Sign in to Netlify with GitHub.
2. Select **Add new project** > **Import an existing project** > **GitHub**.
3. Select `buyyabuyyabuyya/DevappShowcase`.
4. Use the production branch `codex/cloudflare-workers-migration`.
5. Confirm these build settings:
   - Base directory: leave empty.
   - Build command: `npm run build`.
   - Publish directory: `.next`.
   - Node version: `22` (already defined in `netlify.toml`).

## 2. Add environment variables

In Netlify, open **Project configuration** > **Environment variables** and add
the following variables. Copy the current values from the trusted source where
they are stored; do not copy secrets from chat transcripts.

- `APP_URL`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `WEBHOOK_SECRET`

Set `APP_URL` to the temporary Netlify URL for the first deployment. After the
custom domain is active, change it to `https://devappshowcase.com` and redeploy.

`MONGODB_URI`, `CLOUDINARY_*`, and `STRIPE_PRICE_ID` are not currently read by
the application and do not need to be migrated.

## 3. Verify before changing DNS

Trigger a production deployment and test the temporary `*.netlify.app` URL:

- `/`
- `/apps`
- one `/apps/<id>` detail page
- `/sign-in` and `/sign-up`
- sign in and open `/dashboard`
- create or edit an app
- image upload
- Stripe checkout and webhook flow

Do not remove the old hosting projects before these checks pass.

## 4. Connect the domains

1. In Netlify, open **Domain management** > **Add a domain** and add:
   - `devappshowcase.com`
   - `www.devappshowcase.com`
2. Keep the Namecheap nameservers unchanged:
   - `itzel.ns.cloudflare.com`
   - `wells.ns.cloudflare.com`
3. Netlify will show the exact DNS targets for the site. In Cloudflare, open
   **devappshowcase.com** > **DNS** > **Records**.
4. In the Cloudflare Worker, remove both custom-domain routes first:
   - `devappshowcase.com`
   - `www.devappshowcase.com`
5. Create the apex and `www` records exactly as Netlify displays them. Keep
   Cloudflare proxying disabled (DNS only) while Netlify provisions TLS.
6. Wait until both domains show as verified in Netlify, then test HTTPS on both.

Namecheap only delegates DNS to Cloudflare, so no Namecheap IP or nameserver
change is required.

## 5. Cleanup after a stable cutover

Keep the Vercel project and the Cloudflare Worker/Pages project for at least
48 hours as rollback references. After the Netlify deployment is stable:

- remove the obsolete `_vercel` verification TXT record;
- delete the old Cloudflare Pages project if it is no longer needed;
- delete or archive the Cloudflare Worker after confirming no routes use it;
- detach the domains from Vercel, then delete the Vercel project if desired.

## 6. Rotate exposed credentials

Credentials pasted into chat or shown in screenshots must be treated as
exposed. Rotate the Clerk secret, Stripe secret and webhook secret, application
webhook secret, and MongoDB database password. Update Netlify after each
rotation and redeploy. The Firebase browser API key is public by design, but
its allowed APIs and HTTP referrer restrictions should still be reviewed.
