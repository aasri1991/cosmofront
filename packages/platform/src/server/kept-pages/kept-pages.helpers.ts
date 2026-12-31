export const entriesOf = (header: string | null): string[] =>
  header === null
    ? []
    : header
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry !== "");

export function untilOf(header: string | null): number | undefined {
  if (header === null || !/^\d+$/.test(header.trim())) {
    return undefined;
  }
  const until = Number(header.trim());
  return Number.isSafeInteger(until) ? until : undefined;
}

const directivesOf = (cacheControl: string): string[] =>
  cacheControl
    .split(",")
    .map((directive) => directive.trim())
    .filter((directive) => directive !== "");

const nameOf = (directive: string): string => directive.split("=")[0]?.trim().toLowerCase() ?? "";

export function sharedAgeOf(cacheControl: string): number | undefined {
  const directive = directivesOf(cacheControl).find((each) => nameOf(each) === "s-maxage");
  const value = directive?.slice(directive.indexOf("=") + 1).trim();
  return value === undefined || !/^\d+$/.test(value) ? undefined : Number(value);
}

// The answers the platform may keep: a shared copy, with a shared age.
export function isShared(cacheControl: string): boolean {
  const names = directivesOf(cacheControl).map(nameOf);
  const age = sharedAgeOf(cacheControl);
  return (
    names.includes("public") &&
    !names.includes("private") &&
    !names.includes("no-store") &&
    age !== undefined &&
    age > 0
  );
}

// At least a second: a page that read an article already due is still worth keeping a moment.
export const secondsUntil = (until: number, now: number): number => Math.max(1, Math.ceil((until - now) / 1000));

// Never raised: a route's own shorter age stands.
export function lowerSharedAge(cacheControl: string, seconds: number): string {
  return directivesOf(cacheControl)
    .map((directive) => {
      if (nameOf(directive) !== "s-maxage") {
        return directive;
      }
      const age = sharedAgeOf(directive);
      return age === undefined || age <= seconds ? directive : `s-maxage=${String(seconds)}`;
    })
    .join(", ");
}

export const entriesValue = (entries: Iterable<string>): string => [...new Set(entries)].join(",");
