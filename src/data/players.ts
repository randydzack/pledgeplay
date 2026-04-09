export interface Player {
  name: string;
  charity: string;
  charityUrl: string;
  hasCharity: boolean;
  headshotPath: string;
  charityLogoPath: string;
  // Every.org slug or EIN for pre-filled donate links (null = fallback to charityUrl)
  everyOrgId: string | null;
}

export const players: Player[] = [
  {
    name: "Stephen Curry",
    charity: "Eat. Learn. Play. Foundation",
    charityUrl: "https://www.eatlearnplay.org/",
    hasCharity: true,
    headshotPath: "/players/stephen-curry.png",
    charityLogoPath: "/charities/eat-learn-play.png",
    everyOrgId: "831373602", // EIN
  },
  {
    name: "Jimmy Butler III",
    charity: "The Jimmy Butler Foundation",
    charityUrl: "https://projects.propublica.org/nonprofits/organizations/566547924",
    hasCharity: true,
    headshotPath: "/players/jimmy-butler.png",
    charityLogoPath: "/charities/jimmy-butler-foundation.png",
    everyOrgId: "566547924", // EIN
  },
  {
    name: "Draymond Green",
    charity: "Draymond Green Family Foundation",
    charityUrl: "https://www.insidephilanthropy.com/find-a-grant/major-donors/draymond-green",
    hasCharity: true,
    headshotPath: "/players/draymond-green.png",
    charityLogoPath: "/charities/draymond-green-foundation.png",
    everyOrgId: null, // No formal 501c3 found
  },
  {
    name: "Kristaps Porzingis",
    charity: "Porzingis Family Foundation",
    charityUrl: "https://www.charitynavigator.org/ein/474987162",
    hasCharity: true,
    headshotPath: "/players/kristaps-porzingis.png",
    charityLogoPath: "/charities/porzingis-foundation.png",
    everyOrgId: "474987162", // EIN
  },
  {
    name: "Gary Payton II",
    charity: "GPII Foundation (Dyslexia Awareness)",
    charityUrl: "https://gpiifoundation.org/",
    hasCharity: true,
    headshotPath: "/players/gary-payton-ii.png",
    charityLogoPath: "/charities/gpii-foundation.png",
    everyOrgId: "gpii-foundation", // Every.org slug
  },
  {
    name: "Al Horford",
    charity: "Al Horford Foundation",
    charityUrl: "http://www.alhorford.com/",
    hasCharity: true,
    headshotPath: "/players/al-horford.png",
    charityLogoPath: "/charities/al-horford-foundation.png",
    everyOrgId: null, // No EIN found
  },
  {
    name: "Moses Moody",
    charity: "Motivate One Foundation",
    charityUrl: "https://www.mosesmoody.com/",
    hasCharity: true,
    headshotPath: "/players/moses-moody.png",
    charityLogoPath: "/charities/motivate-one.png",
    everyOrgId: null, // No EIN found
  },
  {
    name: "Pat Spencer",
    charity: "Spencer Brothers Foundation (Veterans/PTSD)",
    charityUrl: "https://www.spencerbrothersfoundation.org/",
    hasCharity: true,
    headshotPath: "/players/pat-spencer.png",
    charityLogoPath: "/charities/spencer-brothers.png",
    everyOrgId: null, // No EIN found yet
  },
  {
    name: "Omer Yurtseven",
    charity: "Swish for Change (Ocean Conservation)",
    charityUrl: "https://swishforchange.org/",
    hasCharity: true,
    headshotPath: "/players/omer-yurtseven.png",
    charityLogoPath: "/charities/swish-for-change.png",
    everyOrgId: null, // Not a 501c3
  },
  {
    name: "Brandin Podziemski",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/brandin-podziemski.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Seth Curry",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/seth-curry.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "De'Anthony Melton",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/deanthony-melton.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Gui Santos",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/gui-santos.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Charles Bassey",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/charles-bassey.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Quinten Post",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/quinten-post.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Koby Brea",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/koby-brea.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "LJ Cryer",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/lj-cryer.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Malevy Leons",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/malevy-leons.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Will Richard",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/will-richard.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
  {
    name: "Nate Williams",
    charity: "Warriors Community Foundation",
    charityUrl: "https://community.warriors.com/foundation/",
    hasCharity: true,
    headshotPath: "/players/nate-williams.png",
    charityLogoPath: "/charities/warriors-foundation.png",
    everyOrgId: "454001645", // Warriors Community Foundation EIN
  },
];

export const STAT_CATEGORIES = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
  { key: "minutes", label: "Minutes", icon: "⏱️" },
] as const;

export type StatKey = (typeof STAT_CATEGORIES)[number]["key"];

export interface StatPledge {
  enabled: boolean;
  target: number;
  pledgeAmount: number;
}

export type PledgeMap = Record<StatKey, StatPledge>;

export const emptyPledgeMap = (): PledgeMap => ({
  points: { enabled: false, target: 0, pledgeAmount: 0 },
  rebounds: { enabled: false, target: 0, pledgeAmount: 0 },
  assists: { enabled: false, target: 0, pledgeAmount: 0 },
  blocks: { enabled: false, target: 0, pledgeAmount: 0 },
  minutes: { enabled: false, target: 0, pledgeAmount: 0 },
});

// Map of player name -> their pledge configuration for the game
export type GamePledges = Record<string, PledgeMap>;

/**
 * Build a donate link for a player's charity.
 * If the charity is on Every.org (has everyOrgId), generates a pre-filled Every.org link.
 * Otherwise falls back to the charity's direct URL.
 */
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
    // Every.org donate link format: https://www.every.org/{id}#/donate/{params}
    const url = `https://www.every.org/${player.everyOrgId}#/donate?${params.toString()}`;
    return { url, isEveryOrg: true };
  }
  return { url: player.charityUrl, isEveryOrg: false };
}

// Map of player name -> their current in-game stats
export type LiveStats = Record<string, Record<StatKey, number>>;

// Initialize live stats at zero for all pledged players
export const emptyLiveStats = (gamePledges: GamePledges): LiveStats => {
  const stats: LiveStats = {};
  for (const playerName of Object.keys(gamePledges)) {
    stats[playerName] = {
      points: 0,
      rebounds: 0,
      assists: 0,
      blocks: 0,
      minutes: 0,
    };
  }
  return stats;
};
