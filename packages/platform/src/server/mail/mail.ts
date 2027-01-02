import { z } from "zod";

import { recordOf } from "../api/api.helpers.ts";
import { callPlatform } from "../api/call-platform.ts";
import type { Locale } from "../../locales/locales.ts";
import type { MailStyle } from "../../mail/mail-style.ts";
import { settings } from "../settings/settings.ts";

// The version of the platform's email door this package was written for.
const MAIL_API_VERSION = "v1";

interface MailBase {
  subject: string;
  // The owner's account address when left out; any other must be confirmed in the site's settings. One address a
  // send: to tell several people, send once for each, so each has its own answer.
  to?: string;
  // The visitor's validated address: the owner answers it with "Reply".
  replyTo?: string;
  // The name the reader sees as the sender; the site's name when left out.
  fromName?: string;
  // The text part; derived from the html when left out.
  text?: string;
  // The token a form's guard names its visitor by: a visitor past the platform's cap is refused. Left out by a send
  // of the site's own.
  visitor?: string | undefined;
}

// The platform lays the fields out in a plain message, in the language given.
export interface FieldsMail extends MailBase {
  fields: { label: string; value: string }[];
  intro?: string;
  language?: Locale;
  // The look of the message; the platform's neutral one when left out.
  style?: MailStyle | undefined;
}

// The site writes the whole body.
export interface HtmlMail extends MailBase {
  html: string;
}

export type SiteMail = FieldsMail | HtmlMail;

// Codes, never wording: the site says each one in its own words and languages.
export type MailFailure =
  // The visitor's `replyTo`: a temporary address, or a domain that takes no email.
  | "disposable"
  | "unreachable"
  // The visitor sent the site as many messages as the platform takes from one visitor in an hour.
  | "visitor"
  // The call itself: a field the platform refuses, or the key.
  | "invalid"
  | "unauthorized"
  | "unconfigured"
  | "timeout"
  | "network"
  | "failed";

export type MailResult =
  // `sent` is false on the draft site: the editor shows the owner the email instead.
  | { ok: true; sent: boolean; unconfirmed: string[] }
  | { ok: false; reason: "unconfirmed"; unconfirmed: string[] }
  | { ok: false; reason: "limit"; window: string }
  | { ok: false; reason: MailFailure };

// What the door answers once it took the email.
const TakenSchema = z.object({ sent: z.boolean(), unconfirmed: z.array(z.string()).optional() });

const listOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];

// Sends an email to the site's owner through Cosmofront, from the site's server only: contact forms, never
// marketing. Every outcome is an answer to branch on, so the visitor's words are kept whatever it is.
export async function sendMail(mail: SiteMail): Promise<MailResult> {
  const call = await callPlatform(settings.mail(), "POST", MAIL_API_VERSION, mail);
  if (!call.ok) {
    return call;
  }
  const { response } = call;
  if (response.ok) {
    const taken = TakenSchema.safeParse(call.body);
    if (!taken.success) {
      console.error(`The email's fate is unknown: the platform answered ${response.status} with nothing to read.`);
      return { ok: false, reason: "failed" };
    }
    return { ok: true, sent: taken.data.sent, unconfirmed: taken.data.unconfirmed ?? [] };
  }
  const answer = recordOf(call.body);
  const code = answer["error"];
  if (code === "unconfirmed") {
    return { ok: false, reason: "unconfirmed", unconfirmed: listOf(answer["unconfirmed"]) };
  }
  if (code === "limit") {
    const window = answer["window"];
    return { ok: false, reason: "limit", window: typeof window === "string" ? window : "day" };
  }
  if (code === "disposable" || code === "unreachable" || code === "visitor") return { ok: false, reason: code };
  console.error(`The email was not sent: the platform answered ${response.status}`, answer);
  if (code === "invalid" || code === "unauthorized") return { ok: false, reason: code };
  return { ok: false, reason: "failed" };
}
