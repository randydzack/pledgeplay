import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "Milwaukee Bucks Foundation",
  url: "https://cbo.io/d/donate.php?slug=Bucksfoundation",
  logoPath: "/charities/bucks-foundation.png",
  everyOrgId: "473620094",
};

const CHARITY_DESC = "Improving quality of life for youth and families in Wisconsin through education, health, wellness, and community betterment.";

function makePlayer(name: string, nbaId: number, cost: number): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    cost,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: CHARITY_DESC,
    hasCharity: true,
    headshotPath: `/teams/bucks/players/${slug}.png`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const bucksPlayers: Player[] = [
  { ...makePlayer("Giannis Antetokounmpo", 203507, 35), charity: "Charles Antetokounmpo Family Foundation", charityDescription: "Global social impact offering aid to widows, disaster victims, refugees — focused on maternal health, education, shelter, and mental health.", charityUrl: "https://caff.foundation/donate/", everyOrgId: "872910749" },
  { ...makePlayer("Kyle Kuzma", 1628398, 25), charity: "Kyle Kuzma Family Foundation", charityDescription: "Empowering single mothers and children through sports, education, and life lessons.", charityUrl: "https://www.kylekuzmafamilyfoundation.com/", everyOrgId: "843570333" },
  { ...makePlayer("Myles Turner", 1626167, 22), charity: "Myles Place Foundation", charityDescription: "Focused on services for developmentally disabled individuals.", charityUrl: "https://www.nba.com/bucks/community", everyOrgId: "843238299" },
  { ...makePlayer("Bobby Portis", 1626171, 20), charity: "Bobby Portis Foundation", charityDescription: "Uplifting single mothers and families through community-driven programs in Arkansas and Wisconsin.", charityUrl: "https://www.nba.com/bucks/community", everyOrgId: null },
  makePlayer("Gary Trent Jr.", 1629018, 18),
  makePlayer("Kevin Porter Jr.", 1629645, 15),
  makePlayer("Taurean Prince", 1627752, 14),
  makePlayer("Gary Harris", 203914, 12),
  makePlayer("AJ Green", 1631260, 10),
  makePlayer("Andre Jackson Jr.", 1641748, 10),
  makePlayer("Ousmane Dieng", 1631172, 8),
  makePlayer("Pete Nance", 1631250, 8),
  makePlayer("Jericho Sims", 1630579, 6),
  makePlayer("Ryan Rollins", 1631157, 6),
  makePlayer("Thanasis Antetokounmpo", 203648, 5),
];

export const bucksConfig: TeamConfig = {
  slug: "bucks",
  name: "Milwaukee Bucks",
  shortName: "Bucks",
  sport: "basketball",
  colors: { primary: "#00471B", secondary: "#EEE1C6" },
  players: bucksPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1] },
  gameLabel: "Bucks vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 17,
  bdlStatMap: { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
