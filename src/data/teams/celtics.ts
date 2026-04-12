import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "Boston Celtics Shamrock Foundation",
  url: "https://celtics.ejoinme.org/donate",
  logoPath: "/charities/celtics-foundation.png",
  everyOrgId: "043174933",
};

const CHARITY_DESC = "Extending the Celtics championship legacy into the community through initiatives that benefit children in need across New England.";

function makePlayer(name: string, nbaId: number, cost: number): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    cost,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: CHARITY_DESC,
    hasCharity: true,
    headshotPath: `/teams/celtics/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const celticsPlayers: Player[] = [
  { ...makePlayer("Jayson Tatum", 1628369, 35), charity: "The Jayson Tatum Foundation", charityDescription: "Inspiring and empowering youth through character development, healthy living, education, and mentorship.", charityUrl: "https://thejaysontatumfoundation.org/", everyOrgId: "832696504" },
  { ...makePlayer("Jaylen Brown", 1627759, 33), charity: "7uice Foundation", charityDescription: "Bridging the opportunity gap for youth in underserved Black and Brown communities through education and leadership.", charityUrl: "https://www.the7uicefoundation.org/", everyOrgId: "843380256" },
  makePlayer("Nikola Vucevic", 202696, 25),
  makePlayer("Derrick White", 1628401, 22),
  { ...makePlayer("Payton Pritchard", 1630202, 20), charity: "Payton Pritchard Family Foundation", charityDescription: "Empowering children and teens by providing educational and personal growth opportunities.", charityUrl: "https://paytonpritchardfamilyfoundation.com/", everyOrgId: "881410783" },
  makePlayer("Sam Hauser", 1630573, 14),
  makePlayer("Neemias Queta", 1629674, 12),
  makePlayer("Baylor Scheierman", 1631248, 10),
  makePlayer("Dalano Banton", 1630625, 10),
  makePlayer("Jordan Walsh", 1641775, 8),
  makePlayer("Ron Harper Jr.", 1631199, 8),
  makePlayer("Luka Garza", 1630568, 6),
  makePlayer("John Tonje", 1642910, 5),
  makePlayer("Hugo Gonzalez", 1642864, 5),
  makePlayer("Amari Williams", 1642873, 5),
];

export const celticsConfig: TeamConfig = {
  slug: "celtics",
  name: "Boston Celtics",
  shortName: "Celtics",
  sport: "basketball",
  colors: { primary: "#007A33", secondary: "#BA9653" },
  players: celticsPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1] },
  gameLabel: "Celtics vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 2,
  bdlStatMap: { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
