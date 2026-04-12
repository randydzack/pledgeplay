import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const WCF_DESC = "Supporting education, youth development, and community building for underserved Bay Area youth. Over $50M in impact since 2012.";

const warriorsPlayers: Player[] = [
  // Stars (30-35)
  { name: "Stephen Curry", cost: 35, charity: "Eat. Learn. Play. Foundation", charityDescription: "Ending childhood hunger, ensuring access to education, and providing safe places to play for Oakland kids.", charityUrl: "https://www.eatlearnplay.org/", hasCharity: true, headshotPath: "/players/stephen-curry.png", charityLogoPath: "/charities/eat-learn-play.png", everyOrgId: "831373602" },
  { name: "Jimmy Butler III", cost: 30, charity: "The Jimmy Butler Foundation", charityDescription: "Improving educational opportunities for children from challenging backgrounds and providing financial assistance to schools.", charityUrl: "https://projects.propublica.org/nonprofits/organizations/566547924", hasCharity: true, headshotPath: "/players/jimmy-butler.png", charityLogoPath: "/charities/jimmy-butler-foundation.png", everyOrgId: "566547924" },
  { name: "Draymond Green", cost: 25, charity: "Draymond Green Family Foundation", charityDescription: "Helping underprivileged children in the Bay Area and beyond through youth programs, education, and scholarships.", charityUrl: "https://www.insidephilanthropy.com/find-a-grant/major-donors/draymond-green", hasCharity: true, headshotPath: "/players/draymond-green.png", charityLogoPath: "/charities/draymond-green-foundation.png", everyOrgId: null },
  { name: "Kristaps Porzingis", cost: 30, charity: "Porzingis Family Foundation", charityDescription: "Fighting childhood hunger and supporting youth basketball programs through the KrisStops initiative.", charityUrl: "https://www.charitynavigator.org/ein/474987162", hasCharity: true, headshotPath: "/players/kristaps-porzingis.png", charityLogoPath: "/charities/porzingis-foundation.png", everyOrgId: "474987162" },
  // Starters (18-25)
  { name: "Gary Payton II", cost: 18, charity: "GPII Foundation", charityDescription: "Empowering individuals affected by dyslexia through early screening, detection, and certified assessment for youth.", charityUrl: "https://gpiifoundation.org/", hasCharity: true, headshotPath: "/players/gary-payton-ii.png", charityLogoPath: "/charities/gpii-foundation.png", everyOrgId: "gpii-foundation" },
  { name: "Al Horford", cost: 18, charity: "Al Horford Foundation", charityDescription: "Improving lives of children and families in the Dominican Republic and the U.S. through education, healthcare, and community development.", charityUrl: "http://www.alhorford.com/", hasCharity: true, headshotPath: "/players/al-horford.png", charityLogoPath: "/charities/al-horford-foundation.png", everyOrgId: null },
  { name: "Brandin Podziemski", cost: 20, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/brandin-podziemski.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  // Rotation (10-15)
  { name: "Moses Moody", cost: 12, charity: "Motivate One Foundation", charityDescription: "Empowering youth through leadership and life-skills programming, and fighting food insecurity in Little Rock, AR.", charityUrl: "https://www.mosesmoody.com/", hasCharity: true, headshotPath: "/players/moses-moody.png", charityLogoPath: "/charities/motivate-one.png", everyOrgId: null },
  { name: "Pat Spencer", cost: 10, charity: "Spencer Brothers Foundation", charityDescription: "Supporting veterans battling PTSD through treatment programs, job placement, and clinical research into cold-water immersion therapy.", charityUrl: "https://www.spencerbrothersfoundation.org/", hasCharity: true, headshotPath: "/players/pat-spencer.png", charityLogoPath: "/charities/spencer-brothers.png", everyOrgId: null },
  { name: "Omer Yurtseven", cost: 10, charity: "Swish for Change", charityDescription: "Recovering discarded fishing nets from the ocean and restoring them into basketball nets to fight ocean pollution through sports.", charityUrl: "https://swishforchange.org/", hasCharity: true, headshotPath: "/players/omer-yurtseven.png", charityLogoPath: "/charities/swish-for-change.png", everyOrgId: null },
  { name: "De'Anthony Melton", cost: 12, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/deanthony-melton.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Gui Santos", cost: 10, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/gui-santos.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  // Bench (5-8)
  { name: "Seth Curry", cost: 8, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/seth-curry.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Charles Bassey", cost: 6, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/charles-bassey.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Quinten Post", cost: 6, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/quinten-post.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Koby Brea", cost: 5, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/koby-brea.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "LJ Cryer", cost: 5, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/lj-cryer.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Malevy Leons", cost: 5, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/malevy-leons.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Will Richard", cost: 5, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/will-richard.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
  { name: "Nate Williams", cost: 5, charity: "Warriors Community Foundation", charityDescription: WCF_DESC, charityUrl: "https://community.warriors.com/foundation/", hasCharity: true, headshotPath: "/players/nate-williams.png", charityLogoPath: "/charities/warriors-foundation.png", everyOrgId: "454001645" },
];

export const warriorsConfig: TeamConfig = {
  slug: "warriors",
  name: "Golden State Warriors",
  shortName: "Warriors",
  sport: "basketball",
  colors: { primary: "#1D428A", secondary: "#FFC72C" },
  players: warriorsPlayers,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5, minutes: 48 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1], minutes: [2, 3] },
  gameLabel: "Warriors vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: 10, // placeholder — NBA API key not active yet
  bdlStatMap: {
    pts: "points",
    reb: "rebounds",
    ast: "assists",
    blk: "blocks",
    min: "minutes",
  },
  defaultCharity: {
    name: "Warriors Community Foundation",
    url: "https://community.warriors.com/foundation/",
    logoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645",
  },
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
