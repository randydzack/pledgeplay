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
  name: "New York Yankees Foundation",
  url: "https://www.mlb.com/yankees/community",
  logoPath: "/charities/yankees-foundation.png",
  everyOrgId: "136089577", // EIN: 13-6089577
};

const NYF_DESC = "Promoting positive educational, recreational, and social opportunities for youth and families throughout New York City.";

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
    charityDescription: NYF_DESC,
    hasCharity: true,
    headshotPath: `/teams/yankees/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const yankeesPlayers: Player[] = [
  // Position Players
  { ...makePlayer("Aaron Judge", "batter", 592450), charity: "ALL RISE Foundation", charityDescription: "Inspiring children to become responsible citizens through leadership, education, and character development.", charityUrl: "https://aaronjudgeallrisefoundation.org/", everyOrgId: "831083207" },
  { ...makePlayer("Giancarlo Stanton", "batter", 519317) },
  { ...makePlayer("Jazz Chisholm Jr.", "batter", 665862), charity: "Jazz Chisholm Foundation", charityDescription: "Providing opportunities and fostering wellbeing of young athletes from high-need communities in NY, FL, and the Bahamas.", charityUrl: "https://jazzchisholmfoundation.org/", everyOrgId: "922180289" },
  { ...makePlayer("Austin Wells", "batter", 669224) },
  { ...makePlayer("Cody Bellinger", "batter", 641355) },
  { ...makePlayer("Paul Goldschmidt", "batter", 502671), charity: "Goldy's Fund 4 Kids", charityDescription: "Supporting children and families at Phoenix Children's Hospital through volunteerism and direct assistance.", charityUrl: "http://www.goldysfund4kids.org/", everyOrgId: null },
  { ...makePlayer("Ryan McMahon", "batter", 641857) },
  { ...makePlayer("Ben Rice", "batter", 700250) },
  { ...makePlayer("Amed Rosario", "batter", 642708) },
  { ...makePlayer("Jose Caballero", "batter", 676609) },
  { ...makePlayer("J.C. Escarra", "batter", 641555) },
  { ...makePlayer("Trent Grisham", "batter", 663757) },
  { ...makePlayer("Randal Grichuk", "batter", 545341) },
  // Pitchers
  { ...makePlayer("Max Fried", "pitcher", 608331) },
  { ...makePlayer("Cam Schlittler", "pitcher", 693645) },
  { ...makePlayer("Will Warren", "pitcher", 701542) },
  { ...makePlayer("Ryan Weathers", "pitcher", 677960) },
  { ...makePlayer("David Bednar", "pitcher", 670280) },
  { ...makePlayer("Jake Bird", "pitcher", 656234) },
  { ...makePlayer("Paul Blackburn", "pitcher", 621112) },
  { ...makePlayer("Fernando Cruz", "pitcher", 518585) },
  { ...makePlayer("Camilo Doval", "pitcher", 666808) },
  { ...makePlayer("Brent Headrick", "pitcher", 687396) },
  { ...makePlayer("Tim Hill", "pitcher", 657612) },
  { ...makePlayer("Cade Winquest", "pitcher", 685464) },
  { ...makePlayer("Ryan Yarbrough", "pitcher", 642232) },
];

export const yankeesConfig: TeamConfig = {
  slug: "yankees",
  name: "New York Yankees",
  shortName: "Yankees",
  sport: "baseball",
  colors: { primary: "#0C2340", secondary: "#C4CED4" },  // Navy + silver (white causes contrast issues)
  players: yankeesPlayers,
  statCategories: ALL_STATS,
  statCaps: {
    hits: 5, rbis: 6, home_runs: 3, stolen_bases: 3, runs: 5,
    strikeouts: 15, innings_pitched: 9, wins: 1,
  },
  statIncrements: {
    hits: [0, 1], rbis: [0, 2], home_runs: [0, 1], stolen_bases: [0, 1], runs: [0, 1],
    strikeouts: [1, 3], innings_pitched: [1, 2], wins: [0, 1],
  },
  gameLabel: "Yankees vs. Opponent",
  lockMessage: "Pledges Lock At First Pitch",
  bdlSport: "mlb",
  bdlTeamId: 19,
  bdlStatMap: {
    hits: "hits",
    rbi: "rbis",
    hr: "home_runs",
    stolen_bases: "stolen_bases",
    runs: "runs",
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
