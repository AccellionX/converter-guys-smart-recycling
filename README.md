# Converter Guys · Smart Recycling (Demo PWA)

A premium, mobile-first progressive web app demo for **Converter Guys** (Townshend, VT) — US catalytic converter core buyers. Built to show how photo/serial identification, market-linked quoting, pickup scheduling, mail-in shipping, and ops workflows can automate today’s manual quoting process.

> **Demo only:** AI identification and precious-metal pricing are **simulated**. All state persists in the browser (`localStorage`). No external APIs.

## Stack

- Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui
- Zustand (persisted local state) · Framer Motion · Recharts
- Installable PWA (`manifest` + production service worker)

## Features

- **Identify** converters via photo (simulated vision) or OEM serial
- **Instant quotes** from catalog loadings × demo Pt/Pd/Rh spots
- **Accept quote** → pickup scheduling or mail-in with tracking label
- **Customer dashboard** — order history, timeline, payment status
- **Admin desk** — valuations, grade pricing rules, metal spots, pickups

## Local development

```bash
# Node 20+ recommended
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo path (2 minutes)

1. **Identify** → tap a demo serial (e.g. `25317499`) or upload any photo  
2. Review the **simulated** quote and metal breakdown  
3. **Schedule pickup** or **mail-in** (creates a local order)  
4. Track it on **Orders**; advance workflow from **Admin**

## Deploy on Vercel

1. Push this repo to GitHub / GitLab / Bitbucket  
2. Import in Vercel — framework preset **Next.js**  
3. Deploy (no env vars required)

Or:

```bash
npx vercel
```

## Brand context

Inspired by [converterguys.com](https://www.converterguys.com/) — Tim / Converter Guys, Townshend VT, `(802) 376-4581`, nationwide buyers serving shops, yards, towers, and dealers.
