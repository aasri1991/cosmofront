export type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const readObject = (value: unknown): JsonObject => (isObject(value) ? value : {});

export const readText = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);

export const readList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export const readTexts = (value: unknown): string[] =>
  readList(value).filter((entry): entry is string => typeof entry === "string");
