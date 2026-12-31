import { settings } from "../settings/settings.ts";
import { visitorNetworkOf } from "./visitor.helpers.ts";

// The token a send names its visitor by, from the visitor's network address: a keyed hash under the site's own mail
// key, so the platform never learns the address and no other site's token for the same visitor matches.
export async function signVisitor(address: string | null | undefined): Promise<string | undefined> {
  const key = settings.mail()?.key;
  if (address === null || address === undefined || address === "" || key === undefined) {
    return undefined;
  }
  const encoder = new TextEncoder();
  const secret = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", secret, encoder.encode(visitorNetworkOf(address)));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
