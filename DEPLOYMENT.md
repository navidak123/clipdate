# Deploying Clipdate to your own domain

This walks you from "code on GitHub" to "live at yourdomain.com," for free. It uses **Vercel** (the easiest host for Next.js). Notes for Netlify/Cloudflare are at the bottom.

## Overview

```
GitHub repo ──► Vercel (build + host) ──► your custom domain
                     │
                     └── environment variables (your keys)
```

You'll do four things: deploy, add env vars, connect the domain, then update the OAuth redirect URLs to the real domain.

## 1. Push the code to GitHub

If you haven't yet, follow **[PUBLISHING-TO-GITHUB.md](PUBLISHING-TO-GITHUB.md)**.

## 2. Deploy on Vercel

1. Sign up at [vercel.com](https://vercel.com) with your GitHub account (free "Hobby" plan).
2. **Add New → Project → Import** your `clipdate` repo.
3. Vercel auto-detects Next.js — leave the build settings as-is.
4. Before clicking Deploy, expand **Environment Variables** and add them (next step). Or add them after and redeploy.

## 3. Add environment variables

In the Vercel project: **Settings → Environment Variables**. Add the ones you need (same names as `.env`):

| Variable | Value |
| --- | --- |
| `GEMINI_API_KEY` | your free Gemini key (the shared host engine) |
| `DEFAULT_PROVIDER` | `gemini` |
| `NEXT_PUBLIC_BASE_URL` | `https://yourdomain.com` (your real domain) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | from Google Cloud Console |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` | from Azure |
| `MICROSOFT_TENANT` | `common` |

Add `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` only if you want those as host defaults. After adding/changing variables, trigger a redeploy (**Deployments → … → Redeploy**).

> You can deploy with **only** `GEMINI_API_KEY` to start — calendar OAuth can be added later.

## 4. Connect your custom domain

1. Vercel project → **Settings → Domains → Add** → type your domain (e.g. `yourdomain.com`).
2. Vercel shows DNS records to add. In your **domain registrar** (GoDaddy, Namecheap, Cloudflare, Google Domains, etc.):
   - For the apex/root (`yourdomain.com`): add an **A record** to the IP Vercel gives you, **or** follow their "nameservers" option.
   - For `www`: add a **CNAME** pointing to `cname.vercel-dns.com`.
3. Wait for DNS to propagate (minutes to a couple of hours). Vercel auto-issues a free HTTPS certificate.
4. Set `NEXT_PUBLIC_BASE_URL` to `https://yourdomain.com` and redeploy if you hadn't already.

## 5. Point OAuth at the real domain

This is the step people forget — OAuth will fail until the redirect URLs match your live domain exactly.

**Google** ([console.cloud.google.com](https://console.cloud.google.com) → Credentials → your OAuth client → Authorized redirect URIs), add:
```
https://yourdomain.com/api/auth/google/callback
```

**Microsoft** ([portal.azure.com](https://portal.azure.com) → App registrations → your app → Authentication → Redirect URIs), add:
```
https://yourdomain.com/api/auth/microsoft/callback
```

Keep the `localhost` ones too so local development still works.

## 6. Test it live

- Visit `https://yourdomain.com`, drop an image, confirm events appear.
- Go to **Settings**, connect Google and/or Outlook, add a test event.
- Try the **.ics download**.

## Going public (important)

While Google's OAuth consent screen is in **Testing**, only the test users you list can connect their Google Calendar. To let anyone use it, submit the consent screen for **verification** in Google Cloud Console (required for the calendar scope). Until then, the `.ics` option still works for everyone with zero setup.

## Other hosts

- **Netlify:** import the repo, add the same env vars under Site settings → Environment, add your domain under Domain management. Use the `@netlify/plugin-nextjs` (auto-detected).
- **Cloudflare Pages:** works with the Next.js preset; set env vars under the project's Settings → Environment variables and add your domain under Custom domains.
- **Any Node host:** `npm run build && npm start` behind a reverse proxy; set the same env vars.

The only host-specific parts are where you paste env vars and add the domain — the redirect-URL rule in step 5 is the same everywhere.
