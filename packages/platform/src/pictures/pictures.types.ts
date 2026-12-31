// Where a picture is shown: the box it fills at each breakpoint, and the one file each breakpoint downloads.
export interface SlotOrder {
  media?: string;
  width: string;
  ratio: string;
}

// One file per breakpoint: the box at its widest in that range, served at 1x and 2x.
export interface Slot {
  media?: string;
  width: number;
  height: number;
}

export type Format = "avif" | "webp" | "jpg";

export type Sizer = (width: number, height: number, format: Format, density?: number) => string;

export type CssToken = { kind: "number"; value: number; unit: string } | { kind: "symbol"; value: string };
