# Pushing Otaku Vault to your own GitHub and Vercel

This project currently lives under the Freebuff-connected account. These steps put it under a
different GitHub account and deploy it, without touching the original repo.

## 0. What you need

- Git installed (`git --version` works)
- A GitHub account that is **not** the one linked to Freebuff
- A Vercel account (sign in with GitHub — same account)

## 1. Make a copy that belongs to you

Open a terminal in this project folder.

```bash
# keep the history but drop the old remote
git remote remove origin

# optional: prove the folder is clean
git status
```

## 2. Create the new repo

On the GitHub account you want to use:

1. Go to https://github.com/new
2. Repository name: `otaku-vault`
3. Visibility: **Public** (Vercel can reach it either way, public is simpler for the admins)
4. Do **not** add a README, .gitignore or licence — the project already has them
5. Create repository

## 3. Point this folder at the new repo

Replace `YOUR-USERNAME` with the account you just used.

```bash
git remote add origin https://github.com/YOUR-USERNAME/otaku-vault.git
git branch -M main
git push -u origin main
```

If Git asks for a password, use a **personal access token**, not your account password:
GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) →
Generate new token → tick `repo` → copy it → paste it where Git asks for the password.

Check it worked: open `https://github.com/YOUR-USERNAME/otaku-vault` and confirm the files are there.

## 4. Deploy on Vercel

1. Go to https://vercel.com/new
2. Sign in with **GitHub** and authorise Vercel to read your repositories
3. Find `otaku-vault` in the list and click **Import**
4. Leave everything as detected:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: `next build`
   - Output Directory: `.next`
   - Environment Variables: **none**
5. Click **Deploy** and wait 60–90 seconds

You get a URL like `https://otaku-vault.vercel.app`. That is the link to send the admins.

## 5. Before you send the link

Two things still need real values, plus one reminder:

1. **Bank details** — `lib/site.ts` → `ticketDesk.bank`. Replace the bank name, account name and
   account number with the vault's real Moniepoint account. The ticket desk shows a placeholder
   until you do, and it says so on the page. This is the fallback transfer account; the primary
   flow is Monnify checkout (section 7).
2. **Exec photos** — drop them in `public/img/` named exactly:
   `exec-ken.webp`, `exec-vernum.webp`, `exec-sarzye.webp`, `exec-leo.webp`, `exec-zodiac.webp`,
   `exec-trojan.webp`, `exec-vincent.webp`, `exec-truecomrade.webp`, `exec-ares.webp`,
   `exec-azriel.webp`. Anything missing falls back to the exec's initials automatically.
3. **Tournament & brand art** — already supplied: `tourney-banner.webp` (Kakashi champion
   poster), `tourney-bracket-1.webp` and `tourney-bracket-2.webp` (the two 16-entrant brackets),
   `brand-logo.webp`, `brand-banner.webp` and `brand-vault-house.webp`. Replace the files to swap
   the art without touching code.

Commit and push after adding them, and Vercel redeploys on its own:

```bash
git add public/img lib/site.ts
git commit -m "Add exec photos and real ticket bank details"
git push
```

## 6. Housekeeping

- The exec console at `/admin` is hidden from the site: no nav, footer or page link points at it.
  Access needs an approved email (`lib/site.ts` → `execEmails`) plus the passcode in
  `lib/seed.ts` / `lib/site.ts`. Add the exec addresses to that list before launch. This is a
  client-side gate — it keeps the console out of sight, it is not real security. For that, move the
  check into a server route or middleware once member accounts exist.
- XP, votes and comments live in each visitor's browser. Ticket orders are different: they go
  through the payment API and are stored server-side once Supabase is configured.
- The feed blends Anime News Network, Crunchyroll News and (optionally) X posts every 15 minutes
  via `app/api/feed`.
- The WhatsApp check-in code is in `lib/seed.ts` → `whatsappCodes`.

## 7. Payments: Monnify + Moniepoint

The Doomsday money goes: buyer → Monnify checkout → your Monnify wallet → settlement into the
Moniepoint account you register in Monnify. The site never touches a card number.

### 7a. Moniepoint account

Register the receiving account as the **settlement account** inside Monnify
(Settings → Settlement Accounts), not just on the site. Then put the same details in
`lib/site.ts` → `ticketDesk.bank` so the manual-transfer fallback matches.

### 7b. Monnify values you need

From Monnify → Developers → API Keys / Contracts:

| Variable | Where it comes from |
| --- | --- |
| `MONNIFY_API_KEY` | Developers → API keys (sandbox first) |
| `MONNIFY_SECRET_KEY` | Same screen, shown once |
| `MONNIFY_CONTRACT_CODE` | Developers → Contracts |
| `MONNIFY_BASE_URL` | `https://sandbox.monnify.com` until go-live, then `https://api.monnify.com` |
| `MONNIFY_REDIRECT_URL` | `https://your-domain/events?paid=1` |

Webhook: Monnify → Developers → Webhooks, point it at
`https://your-domain/api/webhooks/monnify`. Monnify signs each body with your secret key and the
route verifies that signature before trusting anything. It then re-checks the transaction with
Monnify, so a forged or replayed webhook cannot mark a seat paid.

### 7c. Storage and email

1. Create a Supabase project, run `db/schema.sql` in the SQL editor.
2. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. RLS is on with no policies, so only the
   server can read or write orders.
3. Add `RESEND_API_KEY` (and optionally `RESEND_FROM`) so confirmed tickets email themselves.
4. Optional: `X_BEARER_TOKEN` adds X anime posts to the news feed.

Copy `.env.example` to `.env.local` for local work; on Vercel add the same names under
Settings → Environment Variables. Never commit the real values.

### 7d. Testing before you take real money

1. Keep `MONNIFY_BASE_URL` on the sandbox and make one test booking on `/events`.
2. Confirm the checkout opens, pay with a sandbox card, and watch the desk flip to **You are in**
   without clicking anything.
3. Send the webhook endpoint a body with no `monnify-signature` header — it must answer `401`.
4. Check that a second webhook for the same reference does not email twice.
5. Only then switch `MONNIFY_BASE_URL` to `https://api.monnify.com` and take a real ₦7,000 test.

### 7e. Gateway-only mode (no database, no email)

The backend sells tickets with **only the Monnify keys** set. With no `SUPABASE_*` or
`RESEND_*` values:

- the order reference is created on the server and handed to Monnify;
- the ticket code is derived from that reference with an HMAC of `MONNIFY_SECRET_KEY`,
  so it is stable across restarts and instances and cannot be forged in the browser;
- `GET /api/orders/<reference>` asks Monnify for the truth on every poll, which is what
  flips the desk to **You are in**;
- the webhook still verifies its signature and answers `200`, but writes nothing.

What you give up: a queryable order list (execs see bookings in Monnify's dashboard), the
seat count on the events page (it counts browser-side reservations only), and automatic
ticket email. Add `SUPABASE_*` and `RESEND_*` later and the same code switches to the
durable path with no changes.

### 7f. What is deliberately server-side

The seat price, the amount charged, the reference and the ticket code are all created on the
server. The browser cannot set a price, book more than 10 seats, or confirm its own payment.
