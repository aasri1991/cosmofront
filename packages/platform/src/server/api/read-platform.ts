import { ENTRIES_HEADER, UNTIL_HEADER } from "../kept-pages/kept-pages.constants.ts";
import { entriesOf, untilOf } from "../kept-pages/kept-pages.helpers.ts";
import { recordRead } from "../kept-pages/kept-pages.ts";
import { settings } from "../settings/settings.ts";

// The version of the platform's read API this package was written for: the platform keeps it as it is.
const API_VERSION = "v1";
const TIMEOUT_MS = 5000;
const KEPT_ANSWERS = 200;
// How long a page built from a remembered answer is kept: an entry changed while the platform failed would
// otherwise show its old content until its next change.
const REMEMBERED_PAGE_MS = 60_000;

export type PlatformQuery = Record<string, string | number | boolean | string[] | undefined>;

// With the entries it shows and the next scheduled article's due time, which a "not modified" answer does not repeat.
interface KeptAnswer {
  etag: string | null;
  body: unknown;
  entries: readonly string[];
  until: number | undefined;
}

// The last good answer of each read: served again when the platform says nothing changed, and when it fails.
const kept = new Map<string, KeptAnswer>();
// The reads under way: visitors asking for the same address at once share one call.
const pending = new Map<string, Promise<KeptAnswer | undefined>>();

class Unavailable extends Error {}

function keep(address: string, answer: KeptAnswer): void {
  kept.delete(address);
  kept.set(address, answer);
  const oldest = kept.keys().next().value;
  if (kept.size > KEPT_ANSWERS && oldest !== undefined) {
    kept.delete(oldest);
  }
}

async function request(address: string, key: string, last: KeptAnswer | undefined): Promise<KeptAnswer | undefined> {
  const response = await fetch(address, {
    headers: {
      authorization: `Bearer ${key}`,
      ...(typeof last?.etag === "string" ? { "if-none-match": last.etag } : {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch((error: unknown) => {
    throw new Unavailable("The platform did not answer", { cause: error });
  });
  if (response.status === 304 && last !== undefined) {
    return last;
  }
  if (response.status === 404) {
    kept.delete(address);
    return undefined;
  }
  if (response.status >= 500 || response.status === 429) {
    throw new Unavailable(`The platform answered ${response.status}`);
  }
  if (!response.ok) {
    throw new Error(`The platform answered ${response.status}: ${await response.text().catch(() => "")}`);
  }
  // An answer cut off on its way, or past the time allowed, is no answer: the last good one is served.
  const body: unknown = await response.json().catch((error: unknown) => {
    throw new Unavailable("The platform's answer could not be read", { cause: error });
  });
  const answer: KeptAnswer = {
    etag: response.headers.get("etag"),
    body,
    entries: entriesOf(response.headers.get(ENTRIES_HEADER)),
    until: untilOf(response.headers.get(UNTIL_HEADER)),
  };
  keep(address, answer);
  return answer;
}

async function read(address: string, key: string, path: string): Promise<KeptAnswer | undefined> {
  const last = kept.get(address);
  try {
    return await request(address, key, last);
  } catch (error) {
    if (last === undefined || !(error instanceof Unavailable)) {
      throw error;
    }
    console.error(`${error.message} for ${path}: its last answer is served.`);
    return { ...last, until: Math.min(last.until ?? Infinity, Date.now() + REMEMBERED_PAGE_MS) };
  }
}

// Noted in the page being rendered, from the caller's own context: visitors sharing one call each note it.
function heard(answer: KeptAnswer | undefined): unknown {
  if (answer === undefined) {
    return undefined;
  }
  recordRead(answer.entries, answer.until);
  return answer.body;
}

// What the platform keeps for this site at a path of its read API; undefined when it has no such entry.
export async function readPlatform(path: string, query: PlatformQuery = {}): Promise<unknown> {
  const blog = settings.blog();
  if (blog === undefined) {
    throw new Error("The blog is not configured: COSMOFRONT_BLOG_URL and COSMOFRONT_BLOG_KEY are unset.");
  }
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) {
      search.set(name, Array.isArray(value) ? value.join(",") : String(value));
    }
  }
  const address = `${blog.url}/${API_VERSION}${path}${search.size === 0 ? "" : `?${search.toString()}`}`;
  const shared = pending.get(address);
  if (shared !== undefined) {
    return shared.then(heard);
  }
  const reading = read(address, blog.key, path).finally(() => {
    pending.delete(address);
  });
  pending.set(address, reading);
  return reading.then(heard);
}
