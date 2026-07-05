# SkillSwap

**Trade what you know for what you need. No money required.**

A mechanic and a cooking teacher shouldn't have to stay strangers just because neither of them can afford to pay the other. SkillSwap is a hyperlocal platform for exchanging skills directly — post what you can offer and what you're looking for, and connect with people nearby.

This started because someone needed their car fixed and couldn't afford a shop. They knew how to build websites. The mechanic down the street had no web presence. It was a ridiculous problem to have. This is the fix.

---

## What it does

- **Post a skill offer** — what you can teach, do, or help with
- **Post a skill request** — what you're looking for from your community
- **Find people nearby** — geolocation-based discovery, sorted by distance
- **Chat in real time** — coordinate directly, no middlemen
- **Build trust** — a simple reputation system based on completed exchanges and reviews

No premium tiers. No featured listings. No algorithmic manipulation.

---

## Tech stack

- **Frontend:** React + Vite, Tailwind CSS, React Query, Zustand, Socket.io-client
- **Backend:** Node.js + Express, Socket.io
- **Database:** PostgreSQL with PostGIS (for real geographic distance queries)
- **Auth:** JWT — stateless, no vendor lock-in
- **Local dev:** Docker Compose (PostGIS image, zero config)

SQL is written by hand — no ORM. If you're learning, the `*.queries.js` files are worth reading.

---

## Running locally

You'll need Docker, Node.js 18+, and about 10 minutes.

```bash
# 1. Clone
git clone https://github.com/your-org/skillswap.git
cd skillswap

# 2. Environment
cp .env.example .env
# Edit .env — set DB_PASSWORD and generate a JWT_SECRET:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 3. Start the database
docker-compose up -d postgres

# 4. Server setup
cd server
npm install
npm run db:migrate    # creates tables
npm run db:seed       # loads realistic dev data
npm run dev           # starts on port 3001

# 5. Client (new terminal)
cd client
npm install
npm run dev           # starts on port 5173
```

Open **http://localhost:5173**. The seed data includes several users with realistic skill listings so you can explore the app without creating everything from scratch.

---

## Project structure

```
skillswap/
├── client/                   # React frontend
│   └── src/
│       ├── features/         # Feature-scoped modules
│       ├── pages/            # Route-level components
│       ├── hooks/            # Custom React hooks
│       ├── services/         # API + socket clients
│       └── store/            # Zustand state
├── server/                   # Express + Socket.io backend
│   └── src/
│       ├── features/         # auth/, skills/, users/, exchanges/, chat/
│       │   └── skills/
│       │       ├── skills.routes.js
│       │       ├── skills.controller.js
│       │       └── skills.queries.js
│       ├── db/               # Pool, migrations, seeds
│       ├── middleware/        # Auth, error handling, rate limiting
│       └── socket/           # Real-time event handlers
├── db/
│   ├── migrations/           # Numbered SQL files, run in order
│   └── seeds/                # Dev data
└── docs/
    └── architecture.md       # Why things are built the way they are
```

---

## Security

A few things to know:

- **Never commit your `.env` file.** It's in `.gitignore`, but double-check before pushing.
- **The `docker-compose.yml` is for local dev only.** Don't use it in production. Use a managed Postgres service (Railway, Render, Supabase) and set credentials via environment variables.
- **Generate a real JWT_SECRET.** Don't use a short string or a default. The command in step 2 above generates a proper one.
- **Rate limiting** is configured on auth and post endpoints out of the box.
- **Passwords** are hashed with bcrypt at cost factor 12.

If you find a security vulnerability, please email us directly rather than opening a public issue.

---

## Deploying

SkillSwap is a standard Node.js + React app. It can be deployed on any platform that supports Node.js and PostgreSQL with the PostGIS extension.

**Easy options:**
- **Railway** — supports PostGIS via a plugin, straightforward Node.js deployment
- **Render** — free tier available, PostGIS supported
- **Fly.io** — good for the backend; use Supabase for the database

**What you need in production:**
- A PostgreSQL database with the PostGIS extension enabled
- Environment variables set (see `.env.example`)
- `npm run db:migrate` run once after deploying
- The client built with `npm run build` and served statically (or via Vercel/Netlify)

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Short version: open an issue before writing code for anything significant, keep PRs focused, and write code like a person will read it.

---

## License

MIT. Use it, fork it, build on it. See [LICENSE](./LICENSE).

---

*Built because the problem was real. If this has helped your community in some way, we'd genuinely love to hear about it.*