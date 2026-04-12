# PledgePlay

**Challenge your friends. Pick your players. Play for charity.**

PledgePlay is a fantasy sports charity platform where you challenge opponents to head-to-head matchups. Pick players, bet on their stats, and the loser donates to the winner's charities. Higher-risk stat targets earn bigger payouts — do you play it safe or swing for the fences?

## How It Works

1. **Challenge** — Pick a game, name your opponent, set the dollar pool and point cap
2. **Pick a side** — Choose which team you're betting on
3. **Build your lineup** — Select players and set stat targets using distribution-based sliders
4. **Watch the game** — Stats progress in real-time (or run a 30-second simulation)
5. **Settle up** — Loser donates the pool to the winner's player charities, split by score contribution

## Betting Model

Every bet costs **5 points** (flat). Payouts scale with difficulty based on each player's personal stats distribution:

| Difficulty | Target | Payout | Hit Rate |
|-----------|--------|--------|----------|
| Easy | -1 SD below average | 6x | ~84% |
| Medium | Player's average | 10x | ~50% |
| Hard | +1 SD above average | 30x | ~16% |
| Heroic | +2 SD above average | 75x | ~2% |

**Strategic tension**: 5 safe bets (5 x 10 = 50 max score) vs 3 safe + 2 heroic (3x10 + 2x75 = 180 max score). The optimal strategy depends on your opponent's choices.

## Quick Start

```bash
git clone git@github.com:travis-oe/pledgeplay.git
cd pledgeplay
git checkout vs-mode
npm install
echo "BALLDONTLIE_API_KEY=your_key" > .env.local  # optional, for live game data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Teams

| Team | Sport | Stat Categories |
|------|-------|----------------|
| Golden State Warriors | NBA | Points, Rebounds, Assists, Blocks |
| LA Clippers | NBA | Points, Rebounds, Assists, Blocks |
| San Francisco Giants | MLB | Hits, RBIs, HR, SB, Runs / K, IP, Wins |
| New York Yankees | MLB | Hits, RBIs, HR, SB, Runs / K, IP, Wins |

## Features

- **VS Mode** — Head-to-head challenges with opponent email, dollar pool, and point cap
- **Distribution-based stat sliders** — Each player's targets are based on their actual season stats (mean, standard deviation, game-by-game histogram)
- **Flat-cost variable-payout betting** — Every bet costs the same but harder targets pay exponentially more
- **30-second game simulation** — Auto-generates opponent picks and runs a sped-up game
- **Real game data** — BallDontLie API integration for live schedules and player stats
- **Charity research** — 70+ players with linked charities, mission descriptions, and Every.org donation links
- **Post-game donations** — Pool split proportionally across winning charities based on score contribution
- **Voluntary donations** — Option to donate to opponent's charities even when you win
- **Multi-sport** — NBA and MLB with position-specific stat categories
- **Dynamic theming** — Each team gets its own color scheme

## Project Structure

```
src/
  app/
    page.tsx                    # Home — Challenge / My Challenges
    challenge/
      page.tsx                  # Pick a game to challenge on
      [matchupId]/page.tsx      # Set stakes (opponent, pool, cap)
    challenges/page.tsx         # View sent/received challenges
    vs/
      page.tsx                  # VS mode matchup browser
      [matchupId]/page.tsx      # Full game flow (pick side, draft, simulate, results)
    [teamSlug]/page.tsx         # Single-team practice mode
    api/
      games/route.ts            # BallDontLie game schedule proxy
      stats/route.ts            # BallDontLie live stats proxy
      player-costs/route.ts     # NBA.com season averages → salary costs
  components/
    SimulationView.tsx          # Split-screen simulation with live score
    SimulationResults.tsx       # Post-game results with charity donation links
    StatSlider.tsx              # Distribution-based target slider with payout badge
    StatHistogram.tsx           # Pure SVG player stat distribution chart
    StatProgressBar.tsx         # Individual stat progress bar (score or $)
    StatPledgeForm.tsx          # Stat target + pledge form
    VsTeamPicker.tsx            # Team selection UI
    PlayerCard.tsx              # Player selection card
    GameDashboard.tsx           # Pre-game pledge dashboard
    LiveGameTracker.tsx         # Real-time stat tracking
    CountdownTimer.tsx          # Game countdown
    PledgeSummary.tsx           # Pledge review
    LockedConfirmation.tsx      # Lock-in confirmation
    PostGameDonation.tsx        # Donation links (standard mode)
  data/
    types.ts                    # Shared TypeScript interfaces
    stats-cache/
      nba-2025.json             # Preprocessed player stats (game logs, distributions, tiers)
      index.ts                  # Cache accessors + interpolatePayout()
    teams/
      warriors.ts               # Warriors roster + charities + costs
      clippers.ts               # Clippers roster + charities + costs
      giants.ts                 # Giants roster + charities + costs
      yankees.ts                # Yankees roster + charities + costs
      index.ts                  # Team registry
  hooks/
    useSimulation.ts            # 30-second game simulation engine
    useLiveStats.ts             # Real API stats + fake fallback
    useFakeLiveStats.ts         # Simulated stat progression
    usePlayerCosts.ts           # NBA.com season average → cost lookup
  services/
    balldontlie.ts              # BallDontLie API client (server-side)
  lib/
    generateOpponentPicks.ts    # Auto-generate plausible opponent lineup
scripts/
  preprocess-stats.mjs          # Fetch game logs from BallDontLie + NBA.com (initial)
  recompute-tiers.mjs           # Recompute payout tiers from cached data (no API)
```

## Data Pipeline

Stats are preprocessed and cached — no API calls at runtime for stat distributions:

1. **`scripts/preprocess-stats.mjs`** — Fetches season averages and game logs from BallDontLie API + NBA.com (run once, or weekly to refresh)
2. **`scripts/recompute-tiers.mjs`** — Recomputes mean, SD, tiers, histograms from cached game logs (instant, no API calls)
3. **`src/data/stats-cache/nba-2025.json`** — Cached output with per-player per-stat distributions

```bash
# Initial data fetch (requires API key)
BALLDONTLIE_API_KEY=key node scripts/preprocess-stats.mjs

# Recompute tiers only (no API needed)
node scripts/recompute-tiers.mjs
```

## Adding a New Team

1. Create `src/data/teams/yourteam.ts` — roster, stats, colors, BDL IDs
2. Download headshots to `public/teams/yourteam/players/`
3. Register in `src/data/teams/index.ts`
4. Add player names to `scripts/preprocess-stats.mjs`
5. Run preprocessing + recompute tiers

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BALLDONTLIE_API_KEY` | No | API key from [app.balldontlie.io](https://app.balldontlie.io). Enables live game data. App works in demo/simulation mode without it. |

## Tech Stack

- **Next.js 16** (App Router, API Routes)
- **React 19**
- **TypeScript 5**
- **Tailwind CSS 4**
- **BallDontLie API** — game schedules, live stats
- **NBA.com Stats API** — season averages (free, no key needed)
- **Every.org** — pre-filled donation links

## License

MIT
