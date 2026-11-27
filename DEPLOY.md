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
   account number with the vault's real account. The ticket desk shows a placeholder until you do,
   and it says so on the page.
2. **Exec photos** — drop them in `public/img/` named exactly:
   `exec-ken.webp`, `exec-vernum.webp`, `exec-sarzye.webp`, `exec-leo.webp`, `exec-zodiac.webp`,
   `exec-trojan.webp`, `exec-vincent.webp`, `exec-truecomrade.webp`, `exec-ares.webp`,
   `exec-azriel.webp`. Anything missing falls back to the exec's initials automatically.
3. **Tournament & brand art** — already supplied: `tourney-banner.webp` (Kakashi champion
   poster), `tourney-bracket.webp` (finished bracket), `brand-logo.webp`, `brand-banner.webp` and
   `brand-vault-house.webp`. Replace the files to swap the art without touching code.

Commit and push after adding them, and Vercel redeploys on its own:

```bash
git add public/img lib/site.ts
git commit -m "Add exec photos and real ticket bank details"
git push
```

## 6. Housekeeping

- Admin passcode is `vault2026` in `lib/seed.ts` and `lib/site.ts`. It is a client-side gate only —
  it hides the console from visitors, it is not security.
- Bookings, XP, votes and comments live in each visitor's browser until a database is connected.
  Two admins will not see each other's bookings yet.
- The feed pulls real anime news from Anime News Network every 30 minutes via `app/api/feed`.
  The WhatsApp check-in code is in `lib/seed.ts` → `whatsappCodes`.
