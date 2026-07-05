# Architecture Decisions

This document explains the key technical choices in SkillSwap and why we made them.
If you're contributing and something seems odd, check here first — there's probably a reason.

---

## Why no ORM?

We write SQL directly using `node-postgres`. The queries live in `*.queries.js` files,
named clearly, with comments explaining any non-obvious parts.

**Why:** SkillSwap's contributor base includes people who are learning to code.
Raw SQL is a real skill; hiding it behind an ORM's abstraction doesn't help anyone learn.
It also keeps queries readable — `findOffersNearLocation` reads almost like English.

The trade-off is more boilerplate for simple CRUD. We accept that.

---

## Why PostGIS instead of lat/lng math in the application?

The naive approach is storing `latitude` and `longitude` as floats and doing bounding box
math in the application ("show results where lat is within ±0.15 degrees of user lat").
This is fast to implement but inaccurate (degrees of longitude vary by latitude) and 
doesn't use indexes well.

PostGIS gives us real geographic distance queries that are indexed, accurate,
and can grow to complex geo features if we need them. The `ST_DWithin` function
uses a spatial index and is fast even with many users.

**The tradeoff:** PostGIS is a Postgres extension — contributors need the `postgis/postgis`
Docker image, not just plain Postgres. We document this clearly.

---

## Why JWT with no refresh tokens (at first)?

We could implement refresh tokens (longer-lived tokens that issue new short-lived tokens),
which gives us the ability to revoke sessions. But it adds complexity:
a refresh token table, rotation logic, revocation checks on every request.

For a community app where sessions being slightly stale is acceptable,
we start simple: 24-hour JWTs. If someone's token leaks, it expires within a day.

We'll add refresh tokens when there's a real need for it.

---

## Why feature-scoped folders instead of MVC?

Many Node.js tutorials organize by layer: `controllers/`, `models/`, `routes/`.
We organize by feature: `features/skills/`, `features/chat/`, `features/users/`.

**Why:** When you're working on "skills," everything you need is in one folder.
You don't hunt across the codebase. Features can also grow independently.

Each feature folder contains:
- `*.routes.js` — URL definitions and middleware
- `*.controller.js` — request/response handling, validation
- `*.queries.js` — all database queries for this feature

---

## Why Socket.io instead of native WebSockets?

Socket.io handles reconnection, rooms, and fallbacks automatically.
The reconnection behavior alone is worth the dependency for a chat feature —
users on flaky mobile connections don't lose messages.

---

## Location privacy

We store user location as a PostGIS geography point, but we only ever ask for
neighborhood-level precision (not home address). The map discovery shows users
a distance label ("0.8 miles away") not their exact location.

In a future version we might add the option to show only city-level location.

---

## Reputation system design

The reputation score is deliberately simple: it goes up with completed exchanges
and positive reviews. We show it as a friendly label ("New", "Trusted", "Community Pillar")
rather than a raw number, to discourage gaming.

What we're explicitly **not** doing:
- Downvotes or negative reputation
- Badges or achievements (gamification that isn't about real trust)
- Reputation decay (people shouldn't lose trust just for being inactive)

The goal is to give enough signal to feel safe meeting a stranger, not to create a
competitive reputation game.