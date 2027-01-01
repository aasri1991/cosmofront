import type { AppAnswer } from "../api/api.ts";
import { readObject } from "../json/json.ts";
import { REFUSALS } from "./dev.constants.ts";

export function readSettings(app: string, { status, answer }: AppAnswer): Record<string, string> {
  const given = answer["env"];
  if (status === 200 && typeof given === "object" && given !== null) {
    return Object.fromEntries(Object.entries(readObject(given)).map(([name, value]) => [name, String(value)]));
  }
  throw new Error(
    REFUSALS[status] ?? `${app} did not give the site's settings (${String(status)}). Try again in a moment.`,
  );
}
