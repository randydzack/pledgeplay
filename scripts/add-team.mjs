#!/usr/bin/env node
/**
 * PropUp Team Creation Pipeline
 *
 * Takes a team config JSON file and:
 * 1. Generates src/data/teams/{slug}.ts
 * 2. Downloads player headshots from NBA/MLB CDN
 * 3. Downloads team charity logo
 * 4. Updates src/data/teams/index.ts
 *
 * Usage: node scripts/add-team.mjs teams/magic.json
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ── Read config ──
const configPath = process.argv[2];
if (!configPath) {
  console.error("Usage: node scripts/add-team.mjs teams/magic.json");
  process.exit(1);
}

const config = JSON.parse(readFileSync(configPath, "utf-8"));
const { slug, name, shortName, sport = "basketball", colors, bdlTeamId, defaultCharity, charityDescription, players } = config;

console.log(`\n=== Adding ${name} (${slug}) ===\n`);

// ── 1. Download headshots ──
const headshotDir = resolve(ROOT, `public/teams/${slug}/players`);
mkdirSync(headshotDir, { recursive: true });

const cdnBase = sport === "basketball"
  ? "https://cdn.nba.com/headshots/nba/latest/1040x760"
  : "https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_213,q_auto:best/v1/people";

console.log(`Downloading ${players.length} headshots...`);
const downloadPromises = [];
for (const player of players) {
  const nameSlug = player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const url = sport === "basketball"
    ? `${cdnBase}/${player.nbaId}.png`
    : `${cdnBase}/${player.nbaId}/headshot/67/current`;
  const dest = resolve(headshotDir, `${nameSlug}.png`);

  if (!existsSync(dest)) {
    downloadPromises.push(`curl -sL "${url}" -o "${dest}"`);
  }
}

if (downloadPromises.length > 0) {
  // Download in batches of 10
  for (let i = 0; i < downloadPromises.length; i += 10) {
    const batch = downloadPromises.slice(i, i + 10);
    execSync(batch.join(" & ") + " & wait", { shell: "/bin/bash" });
    process.stdout.write(`  ${Math.min(i + 10, downloadPromises.length)}/${downloadPromises.length}\n`);
  }
} else {
  console.log("  All headshots already exist");
}

// ── 2. Download charity logo ──
const charityLogoPath = resolve(ROOT, `public/charities/${slug}-foundation.png`);
if (!existsSync(charityLogoPath)) {
  const domain = new URL(defaultCharity.url).hostname;
  console.log(`Downloading charity logo from ${domain}...`);
  execSync(`curl -sL "https://www.google.com/s2/favicons?domain=${domain}&sz=128" -o "${charityLogoPath}"`, { shell: "/bin/bash" });
} else {
  console.log("Charity logo already exists");
}

// ── 3. Generate TypeScript team file ──
const tsPath = resolve(ROOT, `src/data/teams/${slug}.ts`);
const configVarName = `${slug}Config`;

// Build player entries
const playerEntries = players.map((p) => {
  const nameSlug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const hasCustomCharity = p.charity && p.charity !== defaultCharity.name;

  if (hasCustomCharity) {
    return `  { ...makePlayer("${p.name}", ${p.nbaId}, ${p.cost}), charity: "${p.charity}", charityDescription: "${(p.charityDescription || "").replace(/"/g, '\\"')}", charityUrl: "${p.charityUrl || defaultCharity.url}", everyOrgId: ${p.everyOrgId ? `"${p.everyOrgId}"` : "null"} },`;
  }
  return `  makePlayer("${p.name}", ${p.nbaId}, ${p.cost}),`;
});

const tsContent = `import { Player, StatCategory, TeamConfig } from "../types";

const BASKETBALL_STATS: StatCategory[] = [
  { key: "points", label: "Points", icon: "🏀" },
  { key: "rebounds", label: "Rebounds", icon: "📊" },
  { key: "assists", label: "Assists", icon: "🤝" },
  { key: "blocks", label: "Blocks", icon: "🖐️" },
];

const DEFAULT_CHARITY = {
  name: "${defaultCharity.name}",
  url: "${defaultCharity.url}",
  logoPath: "/charities/${slug}-foundation.png",
  everyOrgId: ${defaultCharity.everyOrgId ? `"${defaultCharity.everyOrgId}"` : "null"},
};

const CHARITY_DESC = "${(charityDescription || "").replace(/"/g, '\\"')}";

function makePlayer(name: string, nbaId: number, cost: number): Player {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    name,
    cost,
    charity: DEFAULT_CHARITY.name,
    charityUrl: DEFAULT_CHARITY.url,
    charityDescription: CHARITY_DESC,
    hasCharity: true,
    headshotPath: \`/teams/${slug}/players/\${slug}.png\`,
    charityLogoPath: DEFAULT_CHARITY.logoPath,
    everyOrgId: DEFAULT_CHARITY.everyOrgId,
  };
}

const ${slug}Players: Player[] = [
${playerEntries.join("\n")}
];

export const ${configVarName}: TeamConfig = {
  slug: "${slug}",
  name: "${name}",
  shortName: "${shortName}",
  sport: "${sport}",
  colors: { primary: "${colors.primary}", secondary: "${colors.secondary}" },
  players: ${slug}Players,
  statCategories: BASKETBALL_STATS,
  statCaps: { points: 50, rebounds: 20, assists: 15, blocks: 5 },
  statIncrements: { points: [2, 3], rebounds: [1, 2], assists: [1, 1], blocks: [0, 1] },
  gameLabel: "${shortName} vs. Opponent",
  lockMessage: "Pledges Lock At Tip-Off",
  bdlSport: "nba",
  bdlTeamId: ${bdlTeamId},
  bdlStatMap: { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" },
  defaultCharity: DEFAULT_CHARITY,
  getPlayerStatCategories: () => BASKETBALL_STATS,
};
`;

writeFileSync(tsPath, tsContent);
console.log(`Generated ${tsPath}`);

// ── 4. Update index.ts ──
const indexPath = resolve(ROOT, "src/data/teams/index.ts");
let indexContent = readFileSync(indexPath, "utf-8");

const importLine = `import { ${configVarName} } from "./${slug}";`;
const registryEntry = `  ${slug}: ${configVarName},`;

if (!indexContent.includes(importLine)) {
  // Add import before the TEAMS export
  indexContent = indexContent.replace(
    /\nexport const TEAMS/,
    `\n${importLine}\n\nexport const TEAMS`
  );

  // Add to registry before closing brace
  indexContent = indexContent.replace(
    /\n};/,
    `\n${registryEntry}\n};`
  );

  writeFileSync(indexPath, indexContent);
  console.log(`Updated ${indexPath}`);
} else {
  console.log("Team already in index.ts");
}

// ── Summary ──
console.log(`\n✓ ${name} added successfully!`);
console.log(`  ${players.length} players`);
console.log(`  Route: /${slug}`);
console.log(`\nNext steps:`);
console.log(`  1. Add player names to OUR_PLAYERS in scripts/preprocess-stats.mjs`);
console.log(`  2. Run: BALLDONTLIE_API_KEY=key node scripts/preprocess-stats.mjs`);
console.log(`  3. Run: node scripts/recompute-tiers.mjs`);
