import type { Width } from "./blog.types.ts";

export const TEXT_COLUMN: Width[] = [{ width: "min(100vw, 42rem)" }];
// Tailwind's `md`, where the default gallery and columns go from one layout to the other.
export const GRID_FROM = 768;
export const GRID_MEDIA = "(min-width: 48rem)";
// The gaps of the default columns and gallery: the style sheet sets them and the pictures' widths take them off.
export const COLUMNS_GAP_REM = 1.5;
export const GALLERY_GAP_REM = 0.75;
