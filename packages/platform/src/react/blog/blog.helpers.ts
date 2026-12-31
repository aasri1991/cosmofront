import { readMedia } from "../../pictures/layout.ts";
import { isUnsplash, isUpload, picturePath } from "../../uploads/uploads.ts";
import type { BlogPicture } from "../../blog/blog.schema.ts";
import { GRID_FROM, GRID_MEDIA } from "./blog.constants.ts";
import type { Width } from "./blog.types.ts";

export const ratioOf = (picture: BlogPicture): string =>
  picture.width !== undefined && picture.height !== undefined ? `${picture.width}:${picture.height}` : "3:2";

export function posterOf(src: string): string {
  if (isUpload(src)) {
    return `${picturePath(src)}?w=1280&fm=webp`;
  }
  if (!isUnsplash(src)) {
    return src;
  }
  const sized = new URL(src);
  sized.searchParams.set("w", "1280");
  sized.searchParams.set("fm", "webp");
  sized.searchParams.set("q", "75");
  return sized.href;
}

// The widths of a box inside a grid that changes at `md`: one rule below it, another from it up.
export function inGrid(widths: Width[], below: (width: string) => string, above: (width: string) => string): Width[] {
  const placed = widths.map((entry) => ({
    entry,
    from: entry.media === undefined ? 0 : readMedia(entry.media),
  }));
  const atGrid = placed.filter((slot) => slot.from <= GRID_FROM).sort((first, second) => second.from - first.from)[0];
  return [
    ...placed.filter((slot) => slot.from < GRID_FROM).map(({ entry }) => ({ ...entry, width: below(entry.width) })),
    ...(atGrid === undefined || atGrid.from === GRID_FROM
      ? []
      : [{ media: GRID_MEDIA, width: above(atGrid.entry.width) }]),
    ...placed.filter((slot) => slot.from >= GRID_FROM).map(({ entry }) => ({ ...entry, width: above(entry.width) })),
  ];
}

// One of `count` columns of a line, the gaps between them taken off.
export const share =
  (count: number, gapRem: number) =>
  (width: string): string =>
    `calc((${width} - ${(count - 1) * gapRem}rem) / ${count})`;
