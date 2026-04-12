import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "Sixers Youth Foundation",
  url: "https://sixersyouthfoundation.org/donate/",
  logoPath: "/charities/sixers-foundation.png",
  everyOrgId: "461683699",
};

const CHARITY_DESC = "Using the power of basketball and the 76ers brand to inspire future generations in communities where fans live, work, and play.";

function makePlayer(name: string, nbaId: number, cost: number): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    cost,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: CHARITY_DESC,
    hasCharity: true,
    headshotPath: `/teams/sixers/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const sixersPlayers: Player[] = [
  { ...makePlayer("Joel Embiid", 203954, 35), charity: "In Memory of Arthur Initiative", charityDescription: "$1M in grants to Philadelphia nonprofits honoring his late brother Arthur. Supports youth in Cameroon through education and sports.", charityUrl: "https://www.nba.com/sixers/community", everyOrgId: null },
  { ...makePlayer("Tyrese Maxey", 1630178, 33), charity: "Tyrese Maxey Foundation", charityDescription: "Faith-based nonprofit strengthening families by providing youth with skills and support to become future leaders.", charityUrl: "https://www.tyresemaxeyfoundation.com/", everyOrgId: "871739094" },
  { ...makePlayer("Paul George", 202331, 30), charity: "Paul George Foundation", charityDescription: "Supporting youth health initiatives and education-focused programs.", charityUrl: "https://www.ppf.org/", everyOrgId: "844007059" },
  { ...makePlayer("Kyle Lowry", 200768, 20), charity: "Lowry Love Foundation", charityDescription: "Improving lives of the underprivileged in Philadelphia and Toronto by providing basic necessities like food and clothing.", charityUrl: "http://www.lowrylovefoundation.com/", everyOrgId: null },
  { ...makePlayer("Kelly Oubre Jr.", 1626162, 18), charity: "Dope Soul Foundation", charityDescription: "Providing scholarships to students in Arizona, Texas, and Louisiana through clothing proceeds.", charityUrl: "https://www.nba.com/sixers/community", everyOrgId: null },
  makePlayer("Andre Drummond", 203083, 15),
  makePlayer("Quentin Grimes", 1629656, 14),
  makePlayer("VJ Edgecombe", 1642845, 12),
  makePlayer("Johni Broome", 1641780, 10),
  makePlayer("Adem Bona", 1641737, 10),
  makePlayer("Jabari Walker", 1631133, 8),
  makePlayer("Dominick Barlow", 1631230, 8),
  makePlayer("Justin Edwards", 1642348, 6),
  makePlayer("Trendon Watford", 1630570, 6),
  makePlayer("Dalen Terry", 1631207, 5),
];

export const sixersConfig: TeamConfig = {
  slug: "sixers",
  name: "Philadelphia 76ers",
  shortName: "76ers",
  sport: "basketball",
  colors: { primary: "#006BB6", secondary: "#ED174C" },
  players: sixersPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1] },
  gameLabel: "76ers vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 23,
  bdlStatMap: { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
