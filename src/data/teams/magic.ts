import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "Orlando Magic Youth Foundation",
  url: "https://www.nba.com/magic/omyf/donate-today",
  logoPath: "/charities/magic-foundation.png",
  everyOrgId: "592940230",
};

const CHARITY_DESC = "Helping children in Central Florida realize their full potential through programs that empower families and change lives.";

function makePlayer(name: string, nbaId: number, cost: number): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    cost,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: CHARITY_DESC,
    hasCharity: true,
    headshotPath: `/teams/magic/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const magicPlayers: Player[] = [
  makePlayer("Paolo Banchero", 1631094, 35),
  makePlayer("Franz Wagner", 1630532, 32),
  makePlayer("Desmond Bane", 1630217, 28),
  makePlayer("Jalen Suggs", 1630591, 22),
  { ...makePlayer("Wendell Carter Jr.", 1628976, 20), charity: "A Platform Squared Foundation", charityDescription: "Empowering youth and families with a focus on STEM, financial literacy, and social justice awareness.", charityUrl: "https://aplatformsquared.org/", everyOrgId: null },
  makePlayer("Jonathan Isaac", 1628371, 18),
  makePlayer("Goga Bitadze", 1629048, 15),
  { ...makePlayer("Anthony Black", 1641710, 14), charity: "AB Cares Foundation", charityDescription: "Supports Orlando community through scholarships for young athletes and giving back to underserved communities.", charityUrl: "https://www.nba.com/magic/community", everyOrgId: null },
  makePlayer("Tristan da Silva", 1641783, 12),
  makePlayer("Moritz Wagner", 1629021, 12),
  makePlayer("Jevon Carter", 1628975, 10),
  makePlayer("Jett Howard", 1641724, 8),
  makePlayer("Jamal Cain", 1631288, 6),
  makePlayer("Colin Castleton", 1630658, 6),
  makePlayer("Jase Richardson", 1642859, 5),
];

export const magicConfig: TeamConfig = {
  slug: "magic",
  name: "Orlando Magic",
  shortName: "Magic",
  sport: "basketball",
  colors: { primary: "#0077C0", secondary: "#000000" },
  players: magicPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1] },
  gameLabel: "Magic vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 22,
  bdlStatMap: { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
