/**
 * BallDontLie API client — server-side only.
 * API key read from env var, never sent to client.
 */

const BASE_URL = "https://api.balldontlie.io";

function getApiKey(): string {
  const key = process.env.BALLDONTLIE_API_KEY;
  if (!key) throw new Error("BALLDONTLIE_API_KEY not set in environment");
  return key;
}

async function bdlFetch(path: string, cacheSecs = 0): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout
  try {
    return await fetch(`${BASE_URL}${path}`, {
      headers: { Authorization: getApiKey() },
      signal: controller.signal,
      next: { revalidate: cacheSecs }, // 0 = no cache, >0 = cache for N seconds
    });
  } finally {
    clearTimeout(timeout);
  }
}

// ── Types matching BDL API responses ──

export interface BDLTeam {
  id: number;
  slug: string;
  abbreviation: string;
  display_name: string;
  short_display_name: string;
}

export interface BDLGame {
  id: number;
  home_team_name: string;
  away_team_name: string;
  home_team: BDLTeam;
  away_team: BDLTeam;
  date: string; // ISO timestamp
  status: string; // "STATUS_SCHEDULED" | "STATUS_IN_PROGRESS" | "STATUS_FINAL" etc.
  period: number;
  home_team_data: { hits: number; runs: number; errors: number };
  away_team_data: { hits: number; runs: number; errors: number };
  venue: string;
}

export interface BDLPlayer {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  position: string;
  team: BDLTeam;
}

// Raw stat line from BDL — includes both batting and pitching fields
export interface BDLStatLine {
  player: BDLPlayer;
  game_id: number;
  team_name: string;
  // Batting
  at_bats: number | null;
  runs: number | null;
  hits: number | null;
  rbi: number | null;
  hr: number | null;
  bb: number | null;
  k: number | null;
  stolen_bases: number | null;
  doubles: number | null;
  triples: number | null;
  plate_appearances: number | null;
  // Pitching
  ip: number | null;
  p_hits: number | null;
  p_runs: number | null;
  er: number | null;
  p_bb: number | null;
  p_k: number | null;
  p_hr: number | null;
  pitch_count: number | null;
  wins: number | null;
  losses: number | null;
  saves: number | null;
  // NBA fields (when used for basketball)
  pts?: number | null;
  reb?: number | null;
  ast?: number | null;
  blk?: number | null;
  min?: string | null;
}

// ── API Methods ──

/**
 * Get games for a team on a specific date.
 */
export async function getGames(
  sport: string,
  teamId: number,
  date: string // YYYY-MM-DD
): Promise<BDLGame[]> {
  const res = await bdlFetch(
    `/${sport}/v1/games?team_ids[]=${teamId}&dates[]=${date}&per_page=10`,
    300 // Cache game schedules for 5 minutes
  );
  if (!res.ok) {
    console.error(`BDL games error: ${res.status} ${res.statusText}`);
    return [];
  }
  const json = await res.json();
  return json.data ?? [];
}

/**
 * Get player stats for a specific game.
 * Returns null if the stats endpoint is unavailable (free tier).
 */
export async function getGameStats(
  sport: string,
  gameId: number
): Promise<BDLStatLine[] | null> {
  const res = await bdlFetch(
    `/${sport}/v1/stats?game_ids[]=${gameId}&per_page=100`
  );
  if (res.status === 403 || res.status === 429) {
    // Free tier or rate limited — caller should fall back
    return null;
  }
  if (!res.ok) {
    console.error(`BDL stats error: ${res.status} ${res.statusText}`);
    return null;
  }
  const json = await res.json();
  return json.data ?? null;
}

/**
 * Search for a player by name.
 */
export async function searchPlayer(
  sport: string,
  name: string
): Promise<BDLPlayer[]> {
  const res = await bdlFetch(
    `/${sport}/v1/players?search=${encodeURIComponent(name)}&per_page=5`
  );
  if (!res.ok) return [];
  const json = await res.json();
  return json.data ?? [];
}
