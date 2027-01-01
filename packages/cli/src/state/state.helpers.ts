import { join } from "node:path";

import { readObject, readText } from "../json/json.ts";
import type { Surroundings } from "../machine/machine.types.ts";
import type { KnownSignIn } from "./state.types.ts";

export function stateFolder({ env, platform, home }: Pick<Surroundings, "env" | "platform" | "home">): string {
  const { XDG_CONFIG_HOME: configHome, APPDATA: appData } = env;
  if (configHome) return join(configHome, "cosmofront");
  if (platform === "win32" && appData) return join(appData, "cosmofront");
  return join(home, ".config", "cosmofront");
}

export const stateFileName = (app: string): string => `${new URL(app).host.replace(/[^a-z0-9.-]/gi, "_")}.json`;

export function readKnownSignIn(value: unknown): KnownSignIn | undefined {
  const known = readObject(value);
  const gitUrl = readText(known["gitUrl"]);
  const login = readText(known["login"]);
  const account = readText(known["account"]);
  if (gitUrl === undefined || login === undefined || account === undefined) return undefined;
  return { gitUrl, login, account, setHelper: known["setHelper"] === true };
}
