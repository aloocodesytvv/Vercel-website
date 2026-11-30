# Ashen Wings

Website for **Ashen Wings**, a Mobile Legends: Bang Bang esports organisation.
Branding, player + staff recruitment, and the org promotion board — all in one
site. Tagline: "Rise from the ashes."

Live: https://ashenwings.vercel.app · https://ashenwings.giize.com

## Stack

- Next.js 16 + React 19 (App Router), Tailwind CSS 4, pnpm
- Neon (Postgres, serverless) — tables are created automatically on first use
  (`lib/db.ts` `ensureSchema()`; it runs at most once per serverless instance,
  so the first load after idle is a little slower — that is normal on the free
  tier, not a bug)
- Discord webhook — every submitted form also goes to the team's Discord
  server as an embed (`lib/discord.ts`)

## Run it

```bash
pnpm install
pnpm dev        # local dev
pnpm build      # production build (type errors fail the build on purpose)
```

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string. |
| `DISCORD_WEBHOOK_URL` | Webhook for the applications channel — form submissions land here. |
| `ADMIN_PASSWORD` | Password for `/admin`. Long and random (20+ characters, generated, never reused anywhere else). Only the owner sets it — it is never written in the code or in chat. |
| `ADMIN_SESSION_SECRET` | A second, different long random string. It only signs the admin session cookies — it is never typed anywhere, just pasted into Vercel. If it is not set, the session key is derived from `ADMIN_PASSWORD` instead, so the site keeps working; setting it separately is still the safer setup. |

**If the admin password is ever shared or guessed, change `ADMIN_PASSWORD`
immediately — that invalidates every admin session at once (the emergency
kill-switch).** Admin sessions last 7 days; there is no "log out everywhere"
button, changing the password is how you do it.

## How the pieces fit

- `/` — landing page (hero, featured board posts, roles, process, FAQ)
- `/recruitment` — player and staff application forms (separate flows);
  `/recruitment/status` — applicants check their status with tracking code + email
- `/board` — org promotion board. Gold Featured posts sit on top, normal blue
  below. Nothing goes live automatically — the owner reviews and approves
  every post in `/admin` first.
- `/partners`, `/faq`, `/contact`, `/media-kit`
- `/admin` — dashboard for applications, messages and board posts
  (password-protected; 5 wrong tries per IP per 15 minutes locks the login)

## Abuse guards

- Board form: 5 posts per IP per hour, plus 1 post per contact per hour.
- Contact form: 3 messages per email per hour.
- Applications: one per email + role per 24 hours.
- Status lookup: 10 checks per IP per hour.
- All three public forms have a honeypot field that silently accepts bot
  submissions.
- Board logos are checked on the server: only PNG/JPEG/WebP/GIF data URIs,
  max 500 KB.

## Monitoring

There is no paid monitoring. A free [UptimeRobot](https://uptimerobot.com)
account with an HTTP(S) monitor on `https://ashenwings.vercel.app` (and one on
`/board`), checked every 5 minutes, emails the owner if the site goes down.
That is the alert for downtime or an overnight spam wave — check the admin
board and the Discord channel the next morning.

## Deploy

Push to `main` on GitHub — Vercel deploys automatically. Preview deployments
are SSO-protected. The repo's About link and the Instagram end cards should
point at `ashenwings.giize.com/recruitment`.

## Notes

- The Vercel Hobby plan is free and cannot charge anything (no card on file):
  hitting a limit pauses the site until the monthly window resets, it never
  bills. Same for Neon Free.
- Free-plan limits are generous for this site (1M function calls/month,
  100 GB bandwidth) — the realistic burn risk is spam on the board form,
  which is why it is rate-limited.
- The board sells featuring for ₹29–89, paid off-site via WhatsApp/UPI. The
  site itself takes no payments. Vercel's free plan is meant for
  non-commercial projects, so if Vercel ever flags the featuring money, the
  fix is the $20/month Pro plan, not a rebuild.
