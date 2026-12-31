import type { Format, Slot } from "./pictures.types.ts";

export const LIVE = process.env["NODE_ENV"] === "production";
export const ROOT_FONT_SIZE = 16;
// The box a picture takes on a live page when its layout cannot be read.
export const UNREAD_LAYOUT: Slot = { width: 1280, height: 853 };
// The resizer's widest file: a 2x of a wider box asks for this many pixels instead.
export const LARGEST_FILE = 3840;
export const FORMATS: { format: Format; type: string }[] = [
  { format: "avif", type: "image/avif" },
  { format: "webp", type: "image/webp" },
];
// Unsplash's quality per format; the platform's resizer picks its own.
export const UNSPLASH_QUALITY: Record<Format, string> = { avif: "50", webp: "75", jpg: "75" };
// The resizer's and Unsplash's largest `fp-z`.
export const MAX_ZOOM = 3;

// Small phones, large phones, Tailwind's breakpoints, then wider than the common 1920px screen, so that one gets a
// file of its own width; a layout entry adds its own.
export const BREAKPOINTS = [400, 480, 640, 768, 1024, 1280, 1536, 1921];
// The widest and the tallest box a picture is drawn in: owner content beyond them is cropped to them.
export const WIDEST_RATIO = 5;
export const TALLEST_RATIO = 0.2;
// The widest screen a picture is made for.
export const WIDEST_SCREEN = 2560;
