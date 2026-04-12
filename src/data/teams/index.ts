import { TeamConfig } from "../types";
import { warriorsConfig } from "./warriors";
import { giantsConfig } from "./giants";
import { yankeesConfig } from "./yankees";
import { clippersConfig } from "./clippers";

export const TEAMS: Record<string, TeamConfig> = {
  warriors: warriorsConfig,
  giants: giantsConfig,
  yankees: yankeesConfig,
  clippers: clippersConfig,
};
