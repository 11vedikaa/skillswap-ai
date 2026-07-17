# SkillSwap — Student Skill Exchange Platform

Students trade skills without money. Teach DSA for two hours, earn 2 credits,
spend them learning guitar, UI/UX, or Photoshop from someone else on the platform.

**Stack:** Next.js 14 (App Router) · MongoDB + Mongoose · NextAuth (credentials) ·
Tailwind CSS · Pusher (real-time chat & notifications) · OpenAI (AI match recommendations)

## Features

- Email/password auth (NextAuth, JWT sessions)
- Skill marketplace with search + category filters
- Credit system with **escrow**: credits are held when a session is booked and
  only released to the teacher once both sides confirm it happened
- Booking lifecycle: request → accept/decline → complete → review
- Star ratings that roll up into a running average per user
- AI-powered match recommendations (OpenAI, with a rule-based fallback if no API key is set)
- Weekly availability calendar
- Real-time 1:1 chat (Pusher Channels — private, authenticated channels)

## 1. Local setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) → free M0 cluster → "Connect your application" |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` locally |
| `PUSHER_APP_ID`, `NEXT_PUBLIC_PUSHER_KEY`, `PUSHER_SECRET`, `NEXT_PUBLIC_PUSHER_CLUSTER` | [pusher.com](https://pusher.com) → free tier → create a **Channels** app |
| `OPENAI_API_KEY` | Optional. Without it, AI matching falls back to a keyword+rating scoring algorithm — the app still fully works. |

```bash
npm run dev
```

Open http://localhost:3000.

**Optional:** seed a few demo students into the marketplace so it isn't empty:
```bash
npm run seed
```
(Login for any seeded account: their email, password `password123`.)

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "SkillSwap AI"
gh repo create skillswap-ai --public --source=. --push
# or manually: create a repo on github.com, then
# git remote add origin <your-repo-url> && git push -u origin main
```

## 3. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo you just pushed.
2. In **Environment Variables**, add every key from `.env.example` with your real values.
   - Set `NEXTAUTH_URL` to your production URL — Vercel shows it before first deploy as
     `https://<project-name>.vercel.app`; you can also update it after the first deploy once you know the final URL.
3. Click **Deploy**.
4. Once live, in MongoDB Atlas → Network Access, add `0.0.0.0/0` (allow from anywhere) so Vercel's
   serverless functions can reach your cluster.
5. Visit your live URL, sign up, and (optionally) run `npm run seed` once locally pointed at the
   same `MONGODB_URI` to populate the marketplace.

That's it — share the `https://<project-name>.vercel.app` link.

## Project structure

```
app/
  api/              → all backend routes (auth, users, bookings, reviews, match, messages, pusher)
  (auth)/           → sign in / sign up
  dashboard/        → credit balance, AI matches, upcoming sessions
  marketplace/      → search & browse teachers
  profile/[id]/     → public profile + reviews
  profile/edit/     → manage skills, bio, availability
  bookings/         → session lifecycle: accept/decline/complete/review
  messages/         → real-time chat
models/             → Mongoose schemas (User, Booking, Review, Conversation, Message)
lib/                → mongodb connection, NextAuth config, Pusher, OpenAI clients
components/         → shared UI (Navbar, SkillCard, BookingModal, ChatWindow, etc.)
```

## How the credit system stays trustworthy

Credits move in two steps, both enforced server-side in `app/api/bookings/[id]/route.js`:

1. **On booking** — credits are deducted from the student immediately (escrow), so a
   teacher knows a request is backed by real credits.
2. **On completion** — credits are only paid out to the teacher once **both** the
   teacher and student mark the session complete. If either side cancels or the
   teacher declines, the student is refunded automatically.

No one can unilaterally claim or withhold credits.
