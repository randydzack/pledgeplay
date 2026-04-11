# PledgePlay

**Fantasy sports meets charity.** Pledge donations to player charities based on real game stat targets. When players perform on the field, their charities benefit off of it.

## What Is This?

PledgePlay lets you pick players from real sports teams, set stat targets (e.g., "20+ points" or "3+ home runs"), and pledge a dollar amount to that player's charity if they hit the target. During the game, you watch live progress bars fill up. After the game, you get one-click donation links to fulfill your pledges.

Every player is linked to a charity — either their personal foundation or their team's community fund. The app surfaces each charity's mission so you know exactly what you're supporting.

---

## Prerequisites

You need these installed on your machine:

| Tool | Version | Install |
|------|---------|---------|
| **Node.js** | 18 or higher | [nodejs.org](https://nodejs.org) or `brew install node` |
| **npm** | Comes with Node.js | Included with Node.js |

Optional (for live game stats):

| Tool | Purpose | Get it |
|------|---------|--------|
| **BallDontLie API key** | Real game schedules + live player stats | Free at [app.balldontlie.io](https://app.balldontlie.io) |

The free API tier gives you game schedules and player lookups. The ALL-STAR tier ($9.99/mo) unlocks live in-game player stats. Without any API key, the app runs in demo mode with simulated stats.

---

## Setup

```bash
# 1. Clone the repo
git clone git@github.com:travis-oe/pledgeplay.git
cd pledgeplay

# 2. Install dependencies
npm install

# 3. (Optional) Add your BallDontLie API key
echo "BALLDONTLIE_API_KEY=your_key_here" > .env.local

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Dependencies

All dependencies are installed automatically via `npm install`. Here's what the project uses:

### Runtime
| Package | Version | What it does |
|---------|---------|-------------|
| `next` | 16.2.2 | React framework with file-based routing, API routes, and server-side rendering |
| `react` | 19.2.4 | UI component library |
| `react-dom` | 19.2.4 | React DOM renderer |

### Development
| Package | What it does |
|---------|-------------|
| `tailwindcss` v4 | Utility-first CSS framework for styling |
| `@tailwindcss/postcss` | PostCSS plugin for Tailwind |
| `typescript` v5 | Type-safe JavaScript |
| `eslint` + `eslint-config-next` | Code linting |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript type definitions |

No database, no backend server, no authentication library — it's a standalone Next.js app.

---

## How the App Works (User Flow)

```
Landing Page (/) ── pick a team
       |
  /<teamSlug> ── e.g. /warriors, /giants, /yankees
       |
  1. SELECT ── pick players from the roster
       |
  2. PLEDGE ── for each player, toggle stats and set targets + dollar amounts
       |
  3. REVIEW ── confirm your pledges
       |
  4. DASHBOARD ── see all pledged players, add more, edit, or remove
       |              countdown timer to game time (real if API connected)
       |
  5. LOCK IN ── finalize pledges before the game starts
       |
  6. LIVE TRACKER ── watch progress bars fill as stats come in
       |                (real API stats or simulated demo)
       |
  7. POST-GAME ── donation summary with pre-filled Every.org links
```

---

## Project Structure

```
src/
  app/
    page.tsx                    # Landing page — team selector grid
    [teamSlug]/page.tsx         # Main game flow (all 7 steps above)
    api/
      games/route.ts            # Server-side proxy to BallDontLie games API
      stats/route.ts            # Server-side proxy to BallDontLie stats API
    layout.tsx                  # Root layout (fonts, metadata)
    globals.css                 # Tailwind theme + dynamic color variables

  components/
    PlayerCard.tsx              # Player selection card (headshot + charity)
    StatPledgeForm.tsx          # Toggle stats, set targets and pledge amounts
    PledgeSummary.tsx           # Review pledges before confirming
    GameDashboard.tsx           # All pledged players, countdown, lock-in button
    CountdownTimer.tsx          # Live countdown to game time
    LockedConfirmation.tsx      # Post-lock summary, "Start Game" button
    LiveGameTracker.tsx         # Real-time stat progress bars per player
    StatProgressBar.tsx         # Single stat progress bar (reusable)
    PostGameDonation.tsx        # Post-game donation links aggregated by charity

  data/
    types.ts                    # All shared TypeScript interfaces and helpers
                                #   Player, TeamConfig, StatCategory, PledgeMap,
                                #   GamePledges, LiveStats, GameInfo,
                                #   emptyPledgeMap(), emptyLiveStats(), buildDonateLink()
    teams/
      warriors.ts               # Warriors: 20 players, basketball stats, blue/gold
      giants.ts                 # Giants: 26 players, position-based baseball stats, orange/black
      yankees.ts                # Yankees: 26 players, position-based baseball stats, navy/silver
      index.ts                  # TEAMS registry — maps slug to config

  hooks/
    useLiveStats.ts             # Polls real BallDontLie API, falls back to simulation
    useFakeLiveStats.ts         # Simulated stat increments for demo/testing

  services/
    balldontlie.ts              # BallDontLie API client (server-side only, key from env)

public/
  players/                      # Warriors player headshots (NBA CDN)
  charities/                    # Charity logos/favicons
  teams/
    giants/players/             # Giants player headshots (MLB CDN)
    yankees/players/            # Yankees player headshots (MLB CDN)
```

---

## Key Concepts

### TeamConfig
Each team is defined by a single `TeamConfig` object containing: roster, stat categories, colors, BallDontLie IDs, stat simulation caps, and a `getPlayerStatCategories()` function for position-specific stats (e.g., pitchers vs batters in baseball).

### Dynamic Theming
Team colors are applied via CSS custom properties (`--color-team-primary`, `--color-team-secondary`) set as inline styles on the page wrapper. All components use `bg-team-primary`, `text-team-secondary`, etc. — no team-specific CSS exists.

### Stat Categories
Stats are dynamic strings, not hardcoded types. Basketball has 5 stats (all players). Baseball has 8 stats split by position: 5 for batters (hits, RBIs, HR, SB, runs) and 3 for pitchers (strikeouts, IP, wins).

### BallDontLie Integration
API calls happen server-side via Next.js API routes (`/api/games`, `/api/stats`). The client-side `useLiveStats` hook polls these routes. If the API is unavailable or returns an error, the hook seamlessly falls back to `useFakeLiveStats` for demo purposes.

### Donation Links
After the game, pledges are aggregated by charity (multiple players may share one). Each charity gets a pre-filled [Every.org](https://every.org) donate link with the earned amount, or a direct link to the charity's website.

---

## Adding a New Team

1. Create `src/data/teams/yourteam.ts` — define players, stats, colors, BDL team ID
2. Download headshots to `public/teams/yourteam/players/`
3. Add one line to `src/data/teams/index.ts`
4. Done — `/yourteam` works automatically

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BALLDONTLIE_API_KEY` | No (demo mode without it) | API key from [app.balldontlie.io](https://app.balldontlie.io). Free tier gets game schedules; ALL-STAR ($9.99/mo) gets live stats. |

The key is stored in `.env.local` (gitignored) and only used server-side.

---

## Available Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start development server on localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |

---

## License

MIT
