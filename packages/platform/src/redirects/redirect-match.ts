// Which line of a site's redirections applies to an address, and where it sends it. The platform package serves the
// shipped copy with a copy of this file, kept equal by its parity test: no import, erasable TypeScript only.

export type RedirectLine = { from: string; to: string; status: 301 | 302 };
export type RedirectFound = { line: RedirectLine; to: string };

export const STAR = "*";
const PLACEHOLDER = /^:(\d+)$/;
const UNRESERVED = /^[A-Za-z0-9._~-]$/;

export const partsOf = (path: string): string[] =>
  path === "/" || path === "" ? [] : path.slice(1).split("/");

export const isPatternStart = (from: string): boolean =>
  partsOf(from).includes(STAR);

export const starCount = (from: string): number =>
  partsOf(from).filter((part) => part === STAR).length;

export const placeholderOf = (part: string): number | undefined => {
  const found = PLACEHOLDER.exec(part)?.[1];
  return found === undefined ? undefined : Number(found);
};

export const withoutSlash = (path: string): string => {
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
};

// Each `%xx` in capitals, a character that needs no encoding written as itself.
export const oneSpelling = (path: string): string =>
  path.replace(/%[0-9a-f]{2}/gi, (escape) => {
    const character = String.fromCharCode(Number.parseInt(escape.slice(1), 16));
    return UNRESERVED.test(character) ? character : escape.toUpperCase();
  });

const visited = (pathname: string): string =>
  oneSpelling(withoutSlash(pathname));

// A `*` in the middle catches one part; a final `*` catches what remains, nothing included (the folder itself).
export const capturesOf = (
  from: string,
  path: string,
): string[] | undefined => {
  const pattern = partsOf(from);
  const parts = partsOf(path);
  const open = pattern[pattern.length - 1] === STAR;
  const fixed = open ? pattern.length - 1 : pattern.length;
  if (open ? parts.length < fixed : parts.length !== fixed) return undefined;
  const captures: string[] = [];
  for (let index = 0; index < fixed; index += 1) {
    const expected = pattern[index];
    const part = parts[index];
    if (part === undefined) return undefined;
    if (expected === STAR) {
      if (part === "") return undefined;
      captures.push(part);
      continue;
    }
    if (expected !== part) return undefined;
  }
  if (open) captures.push(parts.slice(fixed).join("/"));
  return captures;
};

// An empty catch leaves no empty part.
export const fillTarget = (to: string, captures: readonly string[]): string => {
  const parts = partsOf(to)
    .flatMap((part) => {
      const index = placeholderOf(part);
      return (index === undefined ? part : captures[index - 1] ?? "").split(
        "/",
      );
    })
    .filter((part) => part !== "");
  return `/${parts.join("/")}`;
};

const fixedBeginning = (from: string): number => {
  const parts = partsOf(from);
  const first = parts.indexOf(STAR);
  return first === -1 ? parts.length : first;
};

const fixedCount = (from: string): number =>
  partsOf(from).filter((part) => part !== STAR).length;

// More fixed parts first, then the longer fixed beginning; the oldest on a tie, as the list comes oldest first.
const ranksBefore = (line: RedirectLine, other: RedirectLine): boolean => {
  const fixed = fixedCount(line.from) - fixedCount(other.from);
  if (fixed !== 0) return fixed > 0;
  return fixedBeginning(line.from) > fixedBeginning(other.from);
};

// It applies before the site's page.
export const matchExact = (
  lines: readonly RedirectLine[],
  pathname: string,
): RedirectFound | undefined => {
  const path = visited(pathname);
  const line = lines.find(
    (candidate) => candidate.from === path && !isPatternStart(candidate.from),
  );
  if (line === undefined || line.to === path) return undefined;
  return { line, to: line.to };
};

// It applies only where the site has no page.
export const matchPattern = (
  lines: readonly RedirectLine[],
  pathname: string,
): RedirectFound | undefined => {
  const path = visited(pathname);
  let best: { line: RedirectLine; captures: string[] } | undefined;
  for (const line of lines) {
    if (!isPatternStart(line.from)) continue;
    const captures = capturesOf(line.from, path);
    if (captures === undefined) continue;
    if (best === undefined || ranksBefore(line, best.line)) {
      best = { line, captures };
    }
  }
  if (best === undefined) return undefined;
  const to = fillTarget(best.line.to, best.captures);
  return to === path ? undefined : { line: best.line, to };
};

export const matchRedirect = (
  lines: readonly RedirectLine[],
  pathname: string,
): RedirectFound | undefined =>
  matchExact(lines, pathname) ?? matchPattern(lines, pathname);
