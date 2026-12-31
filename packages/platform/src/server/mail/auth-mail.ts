import { z } from "zod";

import { recordOf } from "../api/api.helpers.ts";
import { callPlatform } from "../api/call-platform.ts";
import type { Locale } from "../../locales/locales.ts";
import type { MailStyle } from "../../mail/mail-style.ts";
import { settings } from "../settings/settings.ts";

const AUTH_MAIL_PATH = "auth/v1";

// The emails a site's visitor accounts need: the platform writes them, the site names the kind.
export const AUTH_MAIL_KINDS = [
  "verify",
  "reset",
  "magic-link",
  "change-email",
  "delete-account",
  "code",
  "password-changed",
  "existing-account",
] as const;

export type AuthMailKind = (typeof AUTH_MAIL_KINDS)[number];

interface AuthMailBase {
  // One address.
  to: string;
  // English when left out.
  language?: Locale;
  // The token `guardForm` names its visitor by: one visitor cannot have the site email many addresses.
  visitor?: string | undefined;
  // The look of the email; the platform's neutral one when left out.
  style?: MailStyle | undefined;
}

// A link to one of the site's own addresses, and how many minutes it lasts (a week at most).
export interface AuthLinkMail extends AuthMailBase {
  kind: "verify" | "reset" | "magic-link" | "delete-account";
  url: string;
  minutes?: number;
  newEmail?: never;
  code?: never;
}

// Sent to the current address (`to`).
export interface AuthChangeEmailMail extends AuthMailBase {
  kind: "change-email";
  url: string;
  newEmail: string;
  minutes?: number;
  code?: never;
}

// 4 to 12 letters or digits.
export interface AuthCodeMail extends AuthMailBase {
  kind: "code";
  code: string;
  minutes?: number;
  url?: never;
  newEmail?: never;
}

export interface AuthNoticeMail extends AuthMailBase {
  kind: "password-changed" | "existing-account";
  url?: never;
  newEmail?: never;
  code?: never;
  minutes?: never;
}

export type AuthMail = AuthLinkMail | AuthChangeEmailMail | AuthCodeMail | AuthNoticeMail;

// Codes, never wording: the site says each one in its own words and languages.
export type AuthMailFailure =
  | "disposable"
  | "unreachable"
  | "visitor"
  | "budget"
  | "link"
  | "invalid"
  | "unauthorized"
  | "unconfigured"
  | "timeout"
  | "network"
  | "failed";

export type AuthMailResult =
  // `sent` is false on the draft site: the editor shows the owner the email instead.
  | { ok: true; sent: boolean }
  | { ok: false; reason: "recipient"; window: "minute" | "hour" | "day" }
  | { ok: false; reason: "limit"; window: "minute" | "day" }
  | { ok: false; reason: AuthMailFailure };

// What the door answers once it took the email.
const TakenSchema = z.object({ sent: z.boolean() });

const recipientWindowOf = (window: unknown): "minute" | "hour" | "day" =>
  window === "minute" || window === "hour" ? window : "day";

const limitWindowOf = (window: unknown): "minute" | "day" => (window === "minute" ? window : "day");

// Sends an email of the site's visitor accounts through Cosmofront, from the site's server only, and nothing else.
export async function sendAuthMail(mail: AuthMail): Promise<AuthMailResult> {
  const call = await callPlatform(settings.mail(), "POST", AUTH_MAIL_PATH, mail);
  if (!call.ok) {
    return call;
  }
  const { response } = call;
  if (response.ok) {
    const taken = TakenSchema.safeParse(call.body);
    if (!taken.success) {
      console.error(`The auth email's fate is unknown: the platform answered ${response.status} with nothing to read.`);
      return { ok: false, reason: "failed" };
    }
    return { ok: true, sent: taken.data.sent };
  }
  const answer = recordOf(call.body);
  const code = answer["error"];
  if (code === "recipient") return { ok: false, reason: code, window: recipientWindowOf(answer["window"]) };
  if (code === "limit") return { ok: false, reason: code, window: limitWindowOf(answer["window"]) };
  if (code === "disposable" || code === "unreachable" || code === "visitor" || code === "budget") {
    return { ok: false, reason: code };
  }
  // The platform's answer only: what the site sent (the address, the link, the code) is never logged.
  console.error(`The auth email was not sent: the platform answered ${response.status}`, answer);
  if (code === "link" || code === "invalid" || code === "unauthorized") return { ok: false, reason: code };
  return { ok: false, reason: "failed" };
}
