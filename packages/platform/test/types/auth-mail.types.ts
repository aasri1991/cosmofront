// Checked by the type checker before the tests run (`npm test`): never executed.
import type { AuthMail } from "../../esm/server/index.js";

declare const url: string;
declare const notice: { kind: "password-changed"; to: string; url: string };

export function everyShape(): AuthMail[] {
  const accepted: AuthMail[] = [
    { kind: "verify", to: "ada@example.com", url, minutes: 60, language: "fr" },
    { kind: "change-email", to: "ada@example.com", url, newEmail: "ada@example.org" },
    { kind: "code", to: "ada@example.com", code: "48213", visitor: undefined },
    { kind: "existing-account", to: "ada@example.com" },
    { kind: "code", to: "ada@example.com", code: "48213", style: { colors: { accent: "#1a2b3c" } } },
  ];
  const refused: AuthMail[] = [
    // @ts-expect-error A link kind carries its link.
    { kind: "reset", to: "ada@example.com" },
    // @ts-expect-error The new address is the change's.
    { kind: "change-email", to: "ada@example.com", url },
    // @ts-expect-error A code email carries its code.
    { kind: "code", to: "ada@example.com" },
    // @ts-expect-error A notice carries no link.
    { kind: "password-changed", to: "ada@example.com", url },
    // @ts-expect-error A colour is written with its "#".
    { kind: "code", to: "ada@example.com", code: "48213", style: { colors: { accent: "1a2b3c" } } },
    // @ts-expect-error A link kind carries no code.
    { kind: "magic-link", to: "ada@example.com", url, code: "48213" },
  ];
  // @ts-expect-error Not even through a variable, which the excess property check lets through.
  const widened: AuthMail = notice;
  return [...accepted, ...refused, widened];
}
