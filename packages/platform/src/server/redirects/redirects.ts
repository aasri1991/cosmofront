import { z } from "zod";

import { readPlatform } from "../api/read-platform.ts";
import { settings } from "../settings/settings.ts";
import { matchExact, matchPattern, type RedirectFound, type RedirectLine } from "../../redirects/redirect-match.ts";
import { SHIPPED } from "../../redirects/shipped.ts";

const LIFETIME_MS = 60_000;
const RETRY_MS = 10_000;

const LineSchema = z.object({
  from: z.string(),
  to: z.string(),
  status: z.union([z.literal(301), z.literal(302)]),
});
const ListSchema = z.object({ redirects: z.array(z.unknown()) });

// Where an address of the site leads: the start of the line that caught it, the address it is sent to, and its kind.
export type Redirect = RedirectLine;

let draftLines: readonly RedirectLine[] = [];
let readAgainAt = 0;
let reading: Promise<void> | undefined;

async function read(): Promise<void> {
  try {
    const answer = ListSchema.parse(await readPlatform("/redirects"));
    draftLines = answer.redirects.flatMap((entry) => {
      const line = LineSchema.safeParse(entry);
      return line.success ? [line.data] : [];
    });
    readAgainAt = Date.now() + LIFETIME_MS;
  } catch (error) {
    // The lines read before keep answering.
    console.error("The site's redirects were not read:", error);
    readAgainAt = Date.now() + RETRY_MS;
  } finally {
    reading = undefined;
  }
}

// The draft reads the list with its key, again each minute behind the pages, so the owner sees a change before
// publishing. A live site, and a site with no key, serve the copy the build shipped: they never ask the platform.
async function linesOf(): Promise<readonly RedirectLine[]> {
  if (settings.stage() === "live" || settings.blog() === undefined) {
    return SHIPPED;
  }
  if (Date.now() >= readAgainAt) {
    reading ??= read();
    if (readAgainAt === 0) {
      await reading;
    }
  }
  return draftLines;
}

const redirectOf = (found: RedirectFound | undefined): Redirect | undefined =>
  found === undefined ? undefined : { from: found.line.from, to: found.to, status: found.line.status };

// The exact line of an address: it applies before the site's page, in its proxy.
export async function resolveRedirect(pathname: string): Promise<Redirect | undefined> {
  return redirectOf(matchExact(await linesOf(), pathname));
}

// The `*` line that catches an address the site answered "not found": it applies only then, so it never hides a page
// that exists or is created later.
export async function resolveNotFoundRedirect(pathname: string): Promise<Redirect | undefined> {
  return redirectOf(matchPattern(await linesOf(), pathname));
}
