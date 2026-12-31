export const ELEMENT = /^<([a-z][a-z0-9]*)((?:\s+[a-z][a-z0-9-]*="[^"]*")*)\s*>([\s\S]*)<\/\1>$/i;
export const VOID_ELEMENT = /^<(hr|br)\s*\/?>$/i;
export const ATTRIBUTE = /\s+([a-z][a-z0-9-]*)="([^"]*)"/gi;
// What an element of the text may carry as React reads it; anything else keeps the element as written.
export const ATTRIBUTES: Record<string, string> = { id: "id", class: "className", start: "start" };
