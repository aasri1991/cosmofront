import { type JsonObject, readObject, readText } from "../json/json.ts";
import type { Approval, SignInRequest } from "./login.types.ts";

export const computerName = (hostname: string): string => hostname.replace(/\.local$/i, "").slice(0, 60) || "Computer";

export function readRequest(answer: JsonObject): SignInRequest | undefined {
  const code = readText(answer["code"]);
  const secret = readText(answer["secret"]);
  const interval = answer["interval"];
  const expiresAt = readText(answer["expiresAt"]);
  if (code === undefined || secret === undefined || typeof interval !== "number" || expiresAt === undefined) {
    return undefined;
  }
  return { code, secret, interval, expiresAt };
}

export function readApproval(answer: JsonObject): Approval | undefined {
  const gitUrl = readText(answer["gitUrl"]);
  const login = readText(answer["login"]);
  const token = readText(answer["token"]);
  const person = readObject(answer["account"]);
  const account = readText(person["id"]);
  const name = readText(person["name"]);
  const email = readText(person["email"]);
  if (gitUrl === undefined || login === undefined || token === undefined) return undefined;
  if (account === undefined || name === undefined || email === undefined) return undefined;
  return { gitUrl, login, token, account, person: { name, email } };
}
