import { Player, StatCategory, TeamConfig } from "../types";

const BATTER_STATS: StatCategory[] = [
  { key: "hits", label: "Hits", icon: "🏏" },
  { key: "rbis", label: "RBIs", icon: "💪" },
  { key: "home_runs", label: "Home Runs", icon: "💣" },
  { key: "stolen_bases", label: "Stolen Bases", icon: "🏃" },
  { key: "runs", label: "Runs", icon: "🏠" },
];

const PITCHER_STATS: StatCategory[] = [
  { key: "strikeouts", label: "Strikeouts", icon: "🔥" },
  { key: "innings_pitched", label: "Innings Pitched", icon: "⚾" },
  { key: "wins", label: "Wins", icon: "🏆" },
];

const ALL_STATS: StatCategory[] = [...BATTER_STATS, ...PITCHER_STATS];

const DEFAULT_CHARITY = {
  name: "Giants Community Fund",
  url: "https://giantscommunityfund.givingfuel.com",
  logoPath: "/charities/giants-community-fund.png",
  everyOrgId: "943200061", // EIN
};

function makePlayer(
  name: string,
  position: "pitcher" | "batter",
  mlbId: number
): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    position,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: "Improving lives in the Bay Area through education, health, and youth development. Rated 97% by Charity Navigator.",
    hasCharity: true,
    headshotPath: `/teams/giants/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const giantsPlayers: Player[] = [
  // Catchers
  makePlayer("Patrick Bailey", "batter", 672275),
  makePlayer("Daniel Susac", "batter", 691740),
  // Infielders
  makePlayer("Willy Adames", "batter", 642715),
  makePlayer("Luis Arraez", "batter", 650333),
  { ...makePlayer("Matt Chapman", "batter", 656305), charity: "Giants Community Fund ($125K/yr)", charityDescription: "Matt pledges $125K/year through 2030 to support Bay Area youth education and development.", charityUrl: "https://giantscommunityfund.givingfuel.com/giants-community-fund-donation-page" },
  { ...makePlayer("Rafael Devers", "batter", 646240), charity: "Donacion Carita 11", charityDescription: "Building schools, baseball fields, and donating medical equipment in Sanchez, Dominican Republic.", charityUrl: "https://www.instagram.com/rafael.devers/", everyOrgId: null },
  makePlayer("Casey Schmitt", "batter", 669477),
  makePlayer("Christian Koss", "batter", 683766),
  // Outfielders
  makePlayer("Heliot Ramos", "batter", 671218),
  makePlayer("Harrison Bader", "batter", 664056),
  makePlayer("Jung Hoo Lee", "batter", 808982),
  makePlayer("Jerar Encarnacion", "batter", 666464),
  makePlayer("Jared Oliva", "batter", 666931),
  // Starting Pitchers
  { ...makePlayer("Logan Webb", "pitcher", 657277), charity: "Giants Community Fund (Fentanyl Awareness)", charityDescription: "Logan pledges $450K over 5 years for fentanyl awareness after losing his cousin Kade to a counterfeit pill.", charityUrl: "https://giantscommunityfund.givingfuel.com/giants-community-fund-donation-page" },
  makePlayer("Robbie Ray", "pitcher", 592662),
  makePlayer("Landen Roupp", "pitcher", 694738),
  makePlayer("Adrian Houser", "pitcher", 605288),
  makePlayer("Tyler Mahle", "pitcher", 641816),
  // Relief Pitchers
  { ...makePlayer("Ryan Walker", "pitcher", 676254), charity: "Big League Impact / Jesus Over Baseball", charityDescription: "2025 MVP Philanthropist. Providing baseball equipment and resources to impoverished countries, and supporting local Bay Area shelters.", charityUrl: "https://bigleagueimpact.org", everyOrgId: null },
  makePlayer("Erik Miller", "pitcher", 669062),
  makePlayer("Jose Butto", "pitcher", 676130),
  makePlayer("Ryan Borucki", "pitcher", 621366),
  makePlayer("Matt Gage", "pitcher", 657424),
  makePlayer("JT Brubaker", "pitcher", 664141),
  makePlayer("Caleb Kilian", "pitcher", 668873),
  makePlayer("Keaton Winn", "pitcher", 676775),
];

export const giantsConfig: TeamConfig = {
  slug: "giants",
  name: "San Francisco Giants",
  shortName: "Giants",
  sport: "baseball",
  colors: { primary: "#FD5A1E", secondary: "#27251F" },
  players: giantsPlayers,
  statCategories: ALL_STATS,
  statCaps: {
    hits: 5, rbis: 6, home_runs: 3, stolen_bases: 3, runs: 5,
    strikeouts: 15, innings_pitched: 9, wins: 1,
  },
  statIncrements: {
    hits: [0, 1], rbis: [0, 2], home_runs: [0, 1], stolen_bases: [0, 1], runs: [0, 1],
    strikeouts: [1, 3], innings_pitched: [1, 2], wins: [0, 1],
  },
  gameLabel: "Giants vs. Opponent",
  lockMessage: "Pledges Lock At First Pitch",
  bdlSport: "mlb",
  bdlTeamId: 24,
  bdlStatMap: {
    // Batting: BDL field → our stat key
    hits: "hits",
    rbi: "rbis",
    hr: "home_runs",
    stolen_bases: "stolen_bases",
    runs: "runs",
    // Pitching: BDL field → our stat key
    p_k: "strikeouts",
    ip: "innings_pitched",
    wins: "wins",
  },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: (player: Player) => {
    if (player.position === "pitcher") return PITCHER_STATS;
    return BATTER_STATS;
  },
};
