import { ATTRIBUTE, ATTRIBUTES } from "./blog-html.constants.ts";

const decode = (value: string): string =>
  value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

export function attributesOf(written: string): Record<string, string> | undefined {
  const read: Record<string, string> = {};
  for (const [, name = "", value = ""] of written.matchAll(ATTRIBUTE)) {
    const prop = ATTRIBUTES[name.toLowerCase()];
    if (prop === undefined) {
      return undefined;
    }
    read[prop] = decode(value);
  }
  return read;
}
