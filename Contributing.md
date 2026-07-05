# Contributing to SkillSwap

Thanks for wanting to help. This project exists to solve a real problem for real people, and contributions that share that intent are genuinely welcome — whether you're an experienced engineer or picking up your first open source issue.

---

## Before you start

Open an issue before writing code for anything non-trivial. Not to gatekeep, but because it's frustrating to spend time on a PR that turns out to conflict with something already in progress, or that takes the project in a direction we haven't thought through yet. A quick issue first saves everyone time.

For small things — typos, obvious bugs, documentation improvements — just open a PR directly.

---

## Getting the project running

See the README. The short version:

```bash
# Start the database
docker-compose up -d postgres

# Server (in one terminal)
cd server && npm install && npm run db:migrate && npm run db:seed && npm run dev

# Client (in another terminal)
cd client && npm install && npm run dev
```

---

## What we're looking for

**Good first issues** are labeled `good first issue`. These are scoped, self-contained, and documented enough that you can pick them up without needing to know the whole codebase.

**Things that are always welcome:**
- Bug fixes with a clear explanation of what was wrong
- Documentation improvements — especially anything that confused you when setting up
- Accessibility improvements
- Test coverage (we have none yet — this is a real gap)
- Performance improvements with measured before/after

**Things to discuss first:**
- New features
- Architectural changes
- Anything that touches the database schema

---

## Code style

We don't have a linter configured yet (it's on the list). In the meantime:

- Write code like a person will read it — because they will
- Comment the *why*, not just the *what*
- Keep variable names honest: `userLocation` not `ul`, `matchedSkills` not `ms`
- If a function is hard to name, it's probably doing too much
- SQL lives in `*.queries.js` files, named clearly, with comments on anything non-obvious

---

## Pull requests

- Keep PRs focused — one thing per PR makes review much easier
- Write a short description of what changed and why, not just what
- If you fixed a bug, explain what was causing it
- If you added a feature, explain the use case

---

## A note on the mission

SkillSwap is built for low-income communities. Decisions about features, UX, and data handling should keep that in mind. We're not building a growth-hacked marketplace — we're building something that feels trustworthy and accessible to people who may not be tech-savvy.

If a proposed change would make the product slicker but less accessible, that's worth discussing.

---

## Questions

Open an issue and tag it `question`. Or start a discussion in the GitHub Discussions tab if the repo has it enabled.