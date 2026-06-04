# Clipdate

Drop a screenshot, flyer, or message — or just type — and it pulls out the events and adds them to your Google or Outlook calendar. No more retyping dates from a photo of a school newsletter.

**Free, open source, and runs on a free AI tier out of the box.**

![demo placeholder](docs/demo.png)

## What it does

- **Drop an image or type text.** A screenshot of a conversation, a photo of an event flyer, an email, or a quick note like _"dentist Tue 3pm, dinner with Sam Fri 7:30 at Luca's."_
- **AI reads it.** Google Gemini (the free default), Anthropic Claude, or OpenAI extracts a clean list of events: title, date/time, location, attendees, description.
- **Review, then add.** You confirm the events, then push them to **Google Calendar**, **Outlook**, or download a universal **`.ics`** file that works with any calendar app.

No account, no signup, no database. Settings live in your browser; the only external calls are to your chosen AI provider and the calendar you connect.

## Free by default

The default AI engine is **Google Gemini**, which has a genuinely free API tier. Host it once with a Gemini key and anyone who visits can use it immediately. Power users can open **Settings** and paste their own key (Gemini, Claude, or OpenAI) to skip the shared rate limits — their key never leaves their browser.

## How it works

```
Browser (drag/drop + textarea)            Settings (browser localStorage)
        │  image/text + provider + key            provider + API key
        ▼
/api/parse ──► Gemini / Claude / OpenAI ──► structured events JSON
        │
        ▼
You review the events
        │
        ├─► /api/calendar/google     → Google Calendar API
        ├─► /api/calendar/microsoft  → Microsoft Graph API
        └─► /api/ics                 → downloadable .ics file
```

Built with Next.js (App Router). Calendar tokens are stored in httpOnly cookies; AI keys and provider choice live in the browser's local storage.

## Quick start

```bash
git clone https://github.com/navidak123/clipdate.git
cd clipdate
npm install
cp .env.example .env        # add at least a free Gemini key (see below)
npm run dev                 # http://localhost:3000
```

The fastest path: grab a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey), put it in `.env` as `GEMINI_API_KEY`, and you're running. The `.ics` download works with no calendar setup at all.

## Configuration

All settings live in `.env` (copy from `.env.example`).

| Variable | Required for | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | AI parsing (free default) | Free tier — [get one here](https://aistudio.google.com/apikey). |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Optional providers | Only if you want to offer Claude/OpenAI as the host default. |
| `DEFAULT_PROVIDER` | AI default | `gemini` (default), `anthropic`, or `openai`. |
| `NEXT_PUBLIC_BASE_URL` | OAuth redirects | `http://localhost:3000` in dev; your real URL in prod. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Calendar | See setup below. |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` | Outlook | See setup below. |
| `MICROSOFT_TENANT` | Outlook | `common` allows personal + work accounts. |

Users override the AI provider/key per-browser in **Settings** — those values are never sent to your server's storage; they ride along with that user's own parse request.

## Connecting Google Calendar

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create (or pick) a project.
2. **APIs & Services → Library →** enable **Google Calendar API**.
3. **APIs & Services → OAuth consent screen:** choose **External**, fill in app name + your email, and add the scope `.../auth/calendar.events`. While testing, add your Google account under **Test users**.
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application.**
5. Under **Authorized redirect URIs** add exactly:
   ```
   http://localhost:3000/api/auth/google/callback
   ```
   (and your production equivalent, e.g. `https://yourdomain.com/api/auth/google/callback`).
6. Copy the **Client ID** and **Client secret** into `.env`.

> While your consent screen is in "Testing," only listed test users can connect. To open it to everyone, submit it for verification (required for sensitive calendar scopes).

## Connecting Outlook / Microsoft

1. Go to the [Azure Portal](https://portal.azure.com/) → **Microsoft Entra ID → App registrations → New registration**.
2. Under **Supported account types** pick *"Accounts in any organizational directory and personal Microsoft accounts"* (matches `MICROSOFT_TENANT=common`).
3. Set the **Redirect URI** (platform **Web**) to exactly:
   ```
   http://localhost:3000/api/auth/microsoft/callback
   ```
4. From **Overview**, copy the **Application (client) ID** → `MICROSOFT_CLIENT_ID`.
5. **Certificates & secrets → New client secret →** copy the **Value** → `MICROSOFT_CLIENT_SECRET`.
6. **API permissions → Add a permission → Microsoft Graph → Delegated →** add **`Calendars.ReadWrite`** and **`offline_access`**.

## Deploying to your own domain

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for a step-by-step guide to putting this online for free (Vercel) and pointing your custom domain at it, including the exact OAuth redirect URLs to add.

## Security notes

This is a starter, kept deliberately small. Before relying on it heavily:

- Calendar tokens live in httpOnly cookies; there's no refresh-token rotation yet (a connection lasts until the access token expires, then you reconnect via Settings). Wiring `g_refresh` / `ms_refresh` into a refresh call is a great first contribution.
- Add a `state`/PKCE check on the OAuth flows for CSRF protection.
- Never commit `.env`. It's already in `.gitignore`.

## Project structure

```
app/
  page.jsx                    # home: drag/drop, review, add
  settings/page.jsx           # provider + key, connect/disconnect accounts
  Nav.jsx                     # shared top nav
  api/
    parse/                    # image/text -> events (multi-provider)
    auth/{google,microsoft}/  # OAuth start, callback, disconnect
    calendar/{google,microsoft}/ # insert events
    ics/                      # build downloadable .ics
    status/                   # connected accounts + which host keys exist
lib/
  ai/{index,prompt,gemini,anthropic,openai}.js   # provider abstraction
  google.js  microsoft.js  ics.js  event.js  clientSettings.js
```

## Contributing

Issues and PRs welcome. Good first issues: refresh-token handling, recurring events, a time-picker in the review step, more providers (Apple, Fastmail).

## License

MIT — see [LICENSE](LICENSE).
