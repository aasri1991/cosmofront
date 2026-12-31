import { AsyncLocalStorage } from "node:async_hooks";

import { ENTRIES_TOO_MANY, PAGE_ENTRIES_HEADER, UNLABELLED_CACHE } from "./kept-pages.constants.ts";
import { entriesValue, isShared, lowerSharedAge, secondsUntil } from "./kept-pages.helpers.ts";

interface PageReads {
  entries: Set<string>;
  until: number | undefined;
}

// One store for every copy of this package a bundle holds: the site's entry and its pages may each import their own.
const STORE = Symbol.for("cosmofront.page-reads");

function store(): AsyncLocalStorage<PageReads> {
  const found: unknown = Reflect.get(globalThis, STORE);
  if (found instanceof AsyncLocalStorage) {
    return found;
  }
  const made = new AsyncLocalStorage<PageReads>();
  Reflect.set(globalThis, STORE, made);
  return made;
}

export function recordRead(entries: readonly string[], until: number | undefined): void {
  const reads = store().getStore();
  if (reads === undefined) {
    return;
  }
  for (const entry of entries) {
    reads.entries.add(entry);
  }
  if (until !== undefined && (reads.until === undefined || until < reads.until)) {
    reads.until = until;
  }
}

// Renders a page noting its blog reads: a shared answer is read whole, names its entries, ends at the next one due.
export function collectPage(request: Request, render: () => Promise<Response>): Promise<Response> {
  const reads: PageReads = { entries: new Set(), until: undefined };
  return store().run(reads, async () => {
    const response = await render();
    const cacheControl = response.headers.get("cache-control");
    if (request.method !== "GET" || response.status !== 200 || cacheControl === null || !isShared(cacheControl)) {
      return response;
    }
    const body = await response.arrayBuffer();
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: keptHeaders(response.headers, cacheControl, reads),
    });
  });
}

function keptHeaders(sent: Headers, cacheControl: string, reads: PageReads): Headers {
  const headers = new Headers(sent);
  headers.delete(PAGE_ENTRIES_HEADER);
  if (reads.entries.has(ENTRIES_TOO_MANY)) {
    headers.set("cache-control", UNLABELLED_CACHE);
    return headers;
  }
  if (reads.entries.size > 0) {
    headers.set(PAGE_ENTRIES_HEADER, entriesValue(reads.entries));
  }
  if (reads.until !== undefined) {
    headers.set("cache-control", lowerSharedAge(cacheControl, secondsUntil(reads.until, Date.now())));
  }
  return headers;
}
