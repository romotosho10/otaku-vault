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


## 7. Payments: bank transfer only, confirmed by an exec

The desk does not take cards and does not use Monnify any more. The whole flow is:

1. The buyer reserves a seat on `/events`. The desk writes a $6,500-a-seat booking with a
   `OV-XXXX` reference and holds it for 20 minutes.
2. The desk shows the vault's transfer account from `lib/site.ts` → `ticketDesk.bank`
   (Palmpay · Abohi Kenneth · 9035792305) plus the exact amount and the reference.
3. The buyer sends the money, fills in the sender name, optionally attaches a receipt, and taps
   **I have sent the transfer**.
4. Every exec hears about it three ways: an email to `EXEC_NOTIFY_EMAIL`, a message in the
   executive WhatsApp group, and a push alert if an exec enabled it on their phone.
5. An exec opens `/exec/queue`, checks the bank alert, and taps **Approve and send ticket**.
6. The ticket is minted (sequential ticket number + signed QR), emailed to the buyer with the
   ticket PNG attached, and posted to the same exec inbox and group so the confirmation is on
   record.

### 7a. Storage — this is what makes "Reserve" work

The desk keeps every booking in one document and needs somewhere durable to put it.

- **Supabase (free tier, recommended).** Create a project, run `db/bookings.sql` in the SQL
  editor, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the host.
- **A writable disk.** On a VPS set `VAULT_DATA_DIR` to a directory that survives restarts.
- **Nothing configured.** The desk falls back to the OS temp directory, which works on a serverless
  host only until that instance is recycled — bookings, claims and tickets will vanish. If even
  that fails, `POST /api/bookings` now answers `503 STORAGE_NOT_CONFIGURED` with that exact
  instruction instead of a blank "Could not lock that seat".

### 7b. Email (Resend)

Set `RESEND_API_KEY` and `RESEND_FROM`. The from-address must sit on a domain verified in Resend,
otherwise every send is rejected. Two emails leave the app:

- the ticket, to the buyer, with the PNG attached;
- the exec alert, to `EXEC_NOTIFY_EMAIL` (defaults to `otakuvault6@gmail.com`).

### 7c. WhatsApp group alerts (Whapi.Cloud)

An invite link (`chat.whatsapp.com/...`) can only be joined, never posted to, so the alert needs a
group **id**:

1. Create a free Whapi.Cloud sandbox channel and link the exec WhatsApp number (scan the QR).
2. Call `GET https://gate.whapi.cloud/groups` with `Authorization: Bearer <token>`.
3. Copy the id that ends in `@g.us` into `WHATSAPP_GROUP_ID`, and the channel token into
   `WHAPI_TOKEN`.
4. Redeploy. New claims, issued tickets and rejections now land in the group.

The sandbox allows 150 messages a day and five active chats a month, which is plenty for one
screening. Without these two variables the group is skipped and email is the only channel.

### 7d. Test before taking real money

1. Reserve one seat on the live domain. The desk must show `OV-XXXX` and ₦6,500.
2. Send the claim. Check the exec inbox, the WhatsApp group and the exec queue.
3. Approve as an exec. Confirm the ticket number, the emailed PNG, and that
   `/api/tickets/<ticketId>` serves the same image.
4. Approve the same claim from a second exec — the desk must say it is already approved.
5. Scan the QR text twice — the second scan must be refused.
