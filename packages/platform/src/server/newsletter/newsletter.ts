import { z } from "zod";

import { recordOf } from "../api/api.helpers.ts";
import { callPlatform } from "../api/call-platform.ts";
import type { Locale } from "../../locales/locales.ts";
import type { MailStyle } from "../../mail/mail-style.ts";
import { settings } from "../settings/settings.ts";

const NEWSLETTER_PATH = "newsletter/v1";

export interface NewsletterSignUp {
  // The reader's validated address.
  email: string;
  // The language of the page: the confirmation email is written in it.
  language?: Locale | undefined;
  // The name the form gives itself, 60 characters at most: it stays the same when a page is renamed.
  label?: string | undefined;
  // The address of the page the reader signed up on, 500 characters at most.
  page?: string | undefined;
  // The token `guardForm` names its visitor by: a visitor past the platform's cap is refused.
  visitor?: string | undefined;
  // The look of the confirmation email; the platform's neutral one when left out.
  style?: MailStyle | undefined;
}

// Codes, never wording: the site says each one in its own words and languages.
export type SubscribeFailure =
  // The reader's address: a temporary one, or a domain that takes no email.
  | "disposable"
  | "unreachable"
  // The visitor made as many sign-ups as the platform takes from one visitor in an hour.
  | "visitor"
  // The site's list holds as many addresses as the platform keeps for a site.
  | "full"
  // The call itself: a field the platform refuses, or the key.
  | "invalid"
  | "unauthorized"
  | "unconfigured"
  | "timeout"
  | "network"
  // The newsletter service turned off by the site's owner included.
  | "failed";

export type SubscribeResult =
  // The same whether the address was in the list or not: the reader has a confirmation email to open. `stored` is
  // false on the draft site, which keeps nothing.
  | { ok: true; stored: boolean }
  | { ok: false; reason: "limit"; window: string }
  | { ok: false; reason: SubscribeFailure };

// What the door answers once it took the sign-up.
const TakenSchema = z.object({ subscribed: z.boolean() });

// Adds a reader to the newsletter list Cosmofront keeps for the site's owner, from the site's server only. The
// platform sends the confirmation email and nothing else: the owner sends the newsletters with their own tool.
export async function subscribe(signUp: NewsletterSignUp): Promise<SubscribeResult> {
  const call = await callPlatform(settings.mail(), "POST", NEWSLETTER_PATH, signUp);
  if (!call.ok) {
    return call;
  }
  const { response } = call;
  if (response.ok) {
    const taken = TakenSchema.safeParse(call.body);
    if (!taken.success) {
      console.error(`The sign-up's fate is unknown: the platform answered ${response.status} with nothing to read.`);
      return { ok: false, reason: "failed" };
    }
    return { ok: true, stored: taken.data.subscribed };
  }
  const answer = recordOf(call.body);
  const code = answer["error"];
  if (code === "limit") {
    const window = answer["window"];
    return { ok: false, reason: "limit", window: typeof window === "string" ? window : "minute" };
  }
  if (code === "disposable" || code === "unreachable" || code === "visitor") return { ok: false, reason: code };
  // The platform's answer only: the reader's address is never logged.
  console.error(`The sign-up was not stored: the platform answered ${response.status}`, answer);
  if (code === "full" || code === "invalid" || code === "unauthorized") return { ok: false, reason: code };
  return { ok: false, reason: "failed" };
}
