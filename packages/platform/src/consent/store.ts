const STORAGE_KEY = "cosmofront-consent";
const CHANGE_EVENT = "cosmofront:consent-change";
// A choice is asked again after six months, as the French authority recommends.
const LIFETIME_MS = 183 * 24 * 60 * 60 * 1000;

export const PURPOSES = ["audience", "marketing", "media"] as const;
export type Purpose = (typeof PURPOSES)[number];
export type Choices = Partial<Record<Purpose, boolean>>;
type ConsentChoice = "accepted" | "refused" | "unset";

interface StoredConsent {
  // When the visitor last chose, as an ISO date.
  at: string;
  choices: Choices;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

// The gated contents on the page, by holder, and the roots that may show a banner, in the order they came.
const gates = new Map<string, Purpose>();
const roots: string[] = [];
let reopened = false;
// The answer of a browser that refuses storage: it holds for this page, and the next page asks again.
let unkept: StoredConsent | undefined;

function readStored(): StoredConsent | undefined {
  if (unkept !== undefined) {
    return unkept;
  }
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!isRecord(parsed) || typeof parsed["at"] !== "string" || !isRecord(parsed["choices"])) {
      return undefined;
    }
    const age = Date.now() - Date.parse(parsed["at"]);
    if (!(age >= 0 && age < LIFETIME_MS)) {
      return undefined;
    }
    const choices: Choices = {};
    for (const purpose of PURPOSES) {
      const choice = parsed["choices"][purpose];
      if (typeof choice === "boolean") {
        choices[purpose] = choice;
      }
    }
    return { at: parsed["at"], choices };
  } catch {
    return undefined;
  }
}

const changed = (): void => {
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export function consentOf(purpose: Purpose): ConsentChoice {
  const choice = readStored()?.choices[purpose];
  if (choice === undefined) {
    return "unset";
  }
  return choice ? "accepted" : "refused";
}

export const storedChoices = (): Choices => readStored()?.choices ?? {};

// What the open banner asks, comma separated: the purposes held on the page the visitor has not chosen on, or, once
// reopened, every purpose held or already chosen on.
export function askedPurposes(): string {
  const stored = storedChoices();
  const held = new Set(gates.values());
  return PURPOSES.filter((purpose) =>
    reopened ? held.has(purpose) || stored[purpose] !== undefined : held.has(purpose) && stored[purpose] === undefined,
  ).join(",");
}

export const readPurposes = (list: string): Purpose[] =>
  PURPOSES.filter((purpose) => list.split(",").includes(purpose));

// Stores the answer; the page reloads when the visitor took back an agreement already given, since what it loaded
// only leaves with the page.
export function storeConsent(choices: Choices): void {
  const previous = storedChoices();
  const withdrawn = PURPOSES.some((purpose) => previous[purpose] === true && choices[purpose] === false);
  const consent: StoredConsent = { at: new Date().toISOString(), choices: { ...previous, ...choices } };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    unkept = undefined;
  } catch {
    unkept = consent;
  }
  reopened = false;
  if (withdrawn) {
    window.location.reload();
    return;
  }
  changed();
}

export function reopenConsent(): void {
  reopened = true;
  changed();
}

export function subscribeToConsent(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

// A gated content while it is on the page; the returned function lets it go.
export function holdGate(holder: string, purpose: Purpose): () => void {
  gates.set(holder, purpose);
  changed();
  return () => {
    gates.delete(holder);
    changed();
  };
}

// A root while it is on the page: the first one alone shows its banner, so several never stack.
export function holdRoot(root: string): () => void {
  roots.push(root);
  changed();
  return () => {
    const place = roots.indexOf(root);
    if (place === -1) {
      return;
    }
    roots.splice(place, 1);
    changed();
  };
}

export const leadsBanner = (root: string): boolean => roots[0] === root;
