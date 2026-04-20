// ── Shared types for PropUp ──

export interface StatCategory {
  key: string;
  label: string;
  icon: string;
}

export interface StatPledge {
  enabled: boolean;
  target: number;
  pledgeAmount: number; // score earned when stat hits (dollarBet × difficulty / 5)
  dollarBet?: number;   // user-assigned dollar amount for this bet
}

// Dynamic: keys come from the team's stat categories
export type PledgeMap = Record<string, StatPledge>;
export type GamePledges = Record<string, PledgeMap>;
export type LiveStats = Record<string, Record<string, number>>;

export interface Player {
  name: string;
  charity: string;
  charityUrl: string;
  charityDescription?: string; // One-line mission statement
  hasCharity: boolean;
  headshotPath: string;
  charityLogoPath: string;
  everyOrgId: string | null;
  position?: string; // e.g. "pitcher" | "batter" | "guard"
  cost?: number; // Salary cap cost for VS mode (1-50)
}

export interface TeamColors {
  primary: string; // hex
  secondary: string; // hex
}

export interface GameInfo {
  id: number;
  status: string; // "STATUS_SCHEDULED" | "STATUS_IN_PROGRESS" | "STATUS_FINAL" etc.
  startTime: string; // ISO date string
  opponent: string;
  isHome: boolean;
  homeScore: number;
  awayScore: number;
  isLive: boolean;
  isFinal: boolean;
}

export interface TeamConfig {
  slug: string;
  name: string;
  shortName: string;
  sport: string;
  colors: TeamColors;
  players: Player[];
  statCategories: StatCategory[]; // all possible stat categories for this team
  statCaps: Record<string, number>;
  statIncrements: Record<string, [number, number]>;
  gameLabel: string; // e.g. "Warriors vs. Opponent"
  lockMessage: string; // e.g. "Pledges Lock At Tip-Off"
  // BallDontLie API config
  bdlSport: string; // "mlb" | "nba"
  bdlTeamId: number; // BDL team ID
  // Maps BDL stat field names to our stat keys
  bdlStatMap: Record<string, string>; // e.g. { "hr": "home_runs", "k": "strikeouts" }
  defaultCharity: {
    name: string;
    url: string;
    logoPath: string;
    everyOrgId: string | null;
  };
  // Returns stat categories for a specific player (supports position-based stats)
  getPlayerStatCategories: (player: Player) => StatCategory[];
}

// ── Helper functions ──

export const emptyPledgeMap = (statCategories: StatCategory[]): PledgeMap => {
  const map: PledgeMap = {};
  for (const cat of statCategories) {
    map[cat.key] = { enabled: false, target: 0, pledgeAmount: 0, dollarBet: 0 };
  }
  return map;
};

export const emptyLiveStats = (
  gamePledges: GamePledges,
  statCategories: StatCategory[]
): LiveStats => {
  const stats: LiveStats = {};
  for (const playerName of Object.keys(gamePledges)) {
    stats[playerName] = {};
    for (const cat of statCategories) {
      stats[playerName][cat.key] = 0;
    }
  }
  return stats;
};

export function buildDonateLink(
  player: Player,
  amount: number,
  donorEmail?: string,
  donorFirstName?: string
): { url: string; isEveryOrg: boolean } {
  if (player.everyOrgId) {
    const params = new URLSearchParams();
    params.set("amount", amount.toString());
    if (donorEmail) params.set("email", donorEmail);
    if (donorFirstName) params.set("first_name", donorFirstName);
    const url = `https://www.every.org/${player.everyOrgId}#/donate?${params.toString()}`;
    return { url, isEveryOrg: true };
  }
  // For charities without Every.org ID, try to link to an Every.org search
  // so users can find and donate to the charity there (tax-deductible)
  const searchName = encodeURIComponent(player.charity);
  const everyOrgSearch = `https://www.every.org/search?q=${searchName}`;

  // If the charityUrl is just a team community page (not a real donate page),
  // use the Every.org search instead
  const isGenericUrl = player.charityUrl.includes("/community") ||
    player.charityUrl.includes("nba.com/") ||
    player.charityUrl.includes("mlb.com/");

  return {
    url: isGenericUrl ? everyOrgSearch : player.charityUrl,
    isEveryOrg: isGenericUrl, // treat search links as Every.org for UI labeling
  };
}
