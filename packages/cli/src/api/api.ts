import { type JsonObject, readObject } from "../json/json.ts";

const TIMEOUT_MS = 15_000;

export type AppAnswer = { status: number; answer: JsonObject };

export async function ask(app: string, path: string, body: unknown): Promise<AppAnswer> {
  let response: Response;
  try {
    response = await fetch(`${app}/api/cosmofront${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error(`${app} could not be reached. Check your connection, then run the command again.`);
  }
  const answer: unknown = await response.json().catch(() => undefined);
  return { status: response.status, answer: readObject(answer) };
}
