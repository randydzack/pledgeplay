import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "LA Clippers Foundation",
  url: "https://www.nba.com/clippers/community/foundation",
  logoPath: "/charities/clippers-foundation.png",
  everyOrgId: "954493310", // EIN: 95-4493310
};

const LACF_DESC = "Fostering community outreach programs with positive educational, civic, and humanitarian values for children in greater Los Angeles.";

const clippersPlayers: Player[] = [
  // Stars (30-35)
  { name: "Kawhi Leonard", cost: 35, charity: "Kawhi Leonard Charities", charityDescription: "Supporting underserved youth in Southern California through backpack drives, basketball court builds, and community events.", charityUrl: "https://www.nba.com/clippers/kawhi", hasCharity: true, headshotPath: "/teams/clippers/players/kawhi-leonard.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: null },
  { name: "Bradley Beal", cost: 30, charity: "LA Clippers Foundation", charityDescription: "2018-19 NBA Cares Community Assist Award winner. Supports youth mentorship, literacy, and food security.", charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/bradley-beal.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Darius Garland", cost: 30, charity: "DG Foundation", charityDescription: "Empowering communities through sports, education, and mentorship to help the next generation grow and excel.", charityUrl: "https://dariusgarlandfoundation.org/", hasCharity: true, headshotPath: "/teams/clippers/players/darius-garland.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: null },
  // Starters (18-25)
  { name: "Bogdan Bogdanovic", cost: 22, charity: "Bogdan Bogdanovic Foundation", charityDescription: "Helping children through promoting sports, supporting socially disadvantaged individuals, and environmental protection.", charityUrl: "https://bbogdan.com/foundation/", hasCharity: true, headshotPath: "/teams/clippers/players/bogdan-bogdanovic.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: null },
  { name: "Bennedict Mathurin", cost: 20, charity: "The Mathurin Family Foundation", charityDescription: "Fostering equitable access to sports, education, and mentorship, with emphasis on the Haitian community.", charityUrl: "https://www.themathurinfamilyfoundation.org/", hasCharity: true, headshotPath: "/teams/clippers/players/bennedict-mathurin.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: null },
  { name: "John Collins", cost: 20, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/john-collins.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Brook Lopez", cost: 18, charity: "LA Clippers Foundation", charityDescription: "Runs 'Blocks for Books' — $500 per block donated to youth literacy. Over $175K donated to literacy initiatives.", charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/brook-lopez.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Derrick Jones Jr.", cost: 18, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/derrick-jones-jr.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  // Rotation (10-15)
  { name: "Kris Dunn", cost: 12, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/kris-dunn.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Nicolas Batum", cost: 12, charity: "Fondation Batum", charityDescription: "Helping pregnant African women and their children through healthcare and community support.", charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/nicolas-batum.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: null },
  { name: "Isaiah Jackson", cost: 10, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/isaiah-jackson.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "TyTy Washington Jr.", cost: 10, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/tyty-washington-jr.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  // Bench (5-8)
  { name: "Jordan Miller", cost: 8, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/jordan-miller.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Cam Christie", cost: 6, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/cam-christie.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Kobe Sanders", cost: 5, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/kobe-sanders.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
  { name: "Norchad Omier", cost: 5, charity: "LA Clippers Foundation", charityDescription: LACF_DESC, charityUrl: DEFAULT_CHARITY.url, hasCharity: true, headshotPath: "/teams/clippers/players/norchad-omier.png", charityLogoPath: DEFAULT_CHARITY.logoPath, everyOrgId: DEFAULT_CHARITY.everyOrgId },
];

export const clippersConfig: TeamConfig = {
  slug: "clippers",
  name: "LA Clippers",
  shortName: "Clippers",
  sport: "basketball",
  colors: { primary: "#C8102E", secondary: "#1D428A" },
  players: clippersPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5, minutes: 48 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1], minutes: [2, 3] },
  gameLabel: "Clippers vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 13, // Clippers BDL ID (approximate — needs verification when NBA API active)
  bdlStatMap: {
    pts: "points",
    reb: "rebounds",
    ast: "assists",
    blk: "blocks",
    min: "minutes",
  },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
