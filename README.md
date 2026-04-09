# PledgePlay

**Fantasy sports meets charity.** Pledge donations to player charities based on real game stat targets. When players hit their targets on the field, your pledge goes to the causes they champion off of it.

## How It Works

1. **Pick a team** — Warriors (NBA), Giants (MLB), or Yankees (MLB)
2. **Select players** — Each player is linked to a charity (their personal foundation or the team's community fund)
3. **Set stat pledges** — Choose stats to track, set targets, and pledge donation amounts
4. **Watch the game** — Live progress bars track each player's stats in real time
5. **Donate** — After the game, one-click donation links go directly to each earned charity

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org) 18+
- A [BallDontLie](https://app.balldontlie.io) API key (free tier works for game schedules; $9.99/mo ALL-STAR for live stats)

### Setup

```bash
# Clone the repo
git clone <repo-url> pledgeplay
cd pledgeplay

# Install dependencies
npm install

# Add your API key
echo "BALLDONTLIE_API_KEY=your_key_here" > .env.local

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Teams

| Team | Sport | Route | Stats Tracked |
|------|-------|-------|---------------|
| Golden State Warriors | NBA | `/warriors` | Points, Rebounds, Assists, Blocks, Minutes |
| San Francisco Giants | MLB | `/giants` | Batters: Hits, RBIs, HR, SB, Runs / Pitchers: K, IP, Wins |
| New York Yankees | MLB | `/yankees` | Batters: Hits, RBIs, HR, SB, Runs / Pitchers: K, IP, Wins |

## Features

- **Multi-sport support** — NBA and MLB with sport-specific and position-specific stat categories
- **Real game data** — BallDontLie API integration for live game schedules, scores, and player stats
- **Graceful fallback** — Simulated stats when API is unavailable (demo mode)
- **Dynamic theming** — Each team gets its own color scheme via CSS custom properties
- **Charity research** — 70+ players with linked charities, mission descriptions, and Every.org donation links
- **Pre-filled donations** — Post-game donation links auto-fill amounts via Every.org for tax-deductible giving

## Adding a New Team

1. Create `src/data/teams/yourteam.ts`:
   - Define player roster with positions and charity info
   - Set stat categories, caps, and increments
   - Set team colors and BallDontLie team ID
   - Implement `getPlayerStatCategories()` for position-specific stats

2. Add headshots to `public/teams/yourteam/players/`

3. Register in `src/data/teams/index.ts`

That's it — the dynamic `[teamSlug]` route handles the rest automatically.

## Project Structure

```
src/
  app/
    page.tsx                  # Landing page (team selector)
    [teamSlug]/page.tsx       # Team game flow (select, pledge, dashboard, live, donate)
    api/games/route.ts        # Game schedule lookup (server-side)
    api/stats/route.ts        # Live player stats (server-side)
  components/                 # Shared UI (works for any team/sport)
  data/
    types.ts                  # Shared TypeScript interfaces
    teams/                    # Per-team configs (roster, stats, colors, charities)
  hooks/
    useLiveStats.ts           # Real API polling + fake stats fallback
    useFakeLiveStats.ts       # Simulated stats for demo/testing
  services/
    balldontlie.ts            # BallDontLie API client (server-side only)
```

## Tech Stack

- **Next.js 16** (App Router, API Routes)
- **React 19**
- **TypeScript 5**
- **Tailwind CSS 4**
- **BallDontLie API** (game data + live stats)
- **Every.org** (pre-filled donation links)

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BALLDONTLIE_API_KEY` | Yes | API key from [app.balldontlie.io](https://app.balldontlie.io) |

## License

MIT
