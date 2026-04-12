import { TeamConfig } from "../types";
import { warriorsConfig } from "./warriors";
import { giantsConfig } from "./giants";
import { yankeesConfig } from "./yankees";
import { clippersConfig } from "./clippers";

import { magicConfig } from "./magic";

import { celticsConfig } from "./celtics";

import { bucksConfig } from "./bucks";

import { sixersConfig } from "./sixers";

export const TEAMS: Record<string, TeamConfig> = {
  warriors: warriorsConfig,
  giants: giantsConfig,
  yankees: yankeesConfig,
  clippers: clippersConfig,
  magic: magicConfig,
  celtics: celticsConfig,
  bucks: bucksConfig,
  sixers: sixersConfig,
};
