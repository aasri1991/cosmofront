import {
  BREAKPOINTS,
  LIVE,
  MAX_ZOOM,
  ROOT_FONT_SIZE,
  TALLEST_RATIO,
  UNREAD_LAYOUT,
  UNSPLASH_QUALITY,
  WIDEST_RATIO,
  WIDEST_SCREEN,
} from "./pictures.constants.ts";
import { LayoutError, measure } from "./measure.ts";
import type { Format, Sizer, Slot, SlotOrder } from "./pictures.types.ts";
import { isUnsplash, isUpload, picturePath } from "../uploads/uploads.ts";

// A breakpoint in CSS pixels.
export function readMedia(media: string): number {
  const match = /^\(\s*min-width\s*:\s*(\d+(?:\.\d+)?)(px|rem|em)\s*\)$/i.exec(media.trim());
  if (match === null) {
    throw new LayoutError(
      `"${media}" is not a breakpoint: write (min-width: 1024px) or (min-width: 64rem), the same as the layout's.`,
    );
  }
  const value = Number(match[1]);
  return match[2]?.toLowerCase() === "px" ? value : value * ROOT_FONT_SIZE;
}

function parseRatio(ratio: string): number {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(ratio);
  const value = match === null ? Number.NaN : Number(match[1]) / Number(match[2]);
  if (!(value > 0 && Number.isFinite(value))) {
    throw new LayoutError(`"${ratio}" is not a ratio: write width:height, like 16:9, 4:3, 1:1 or 3:4.`);
  }
  return Math.min(WIDEST_RATIO, Math.max(TALLEST_RATIO, value));
}

function readLayout(orders: SlotOrder[]): Slot[] {
  const placed = orders.map((order) => ({
    order,
    from: order.media === undefined ? 0 : readMedia(order.media),
  }));
  if (placed.filter((slot) => slot.order.media === undefined).length !== 1) {
    throw new LayoutError("The layout needs exactly one entry without media: the box on the smallest screens.");
  }
  const sorted = placed.sort((first, second) => first.from - second.from);
  if (new Set(sorted.map((slot) => slot.from)).size !== sorted.length) {
    throw new LayoutError("Two entries of the layout have the same breakpoint.");
  }
  const entryAt = (screen: number) => sorted.findLast((slot) => slot.from <= screen) ?? sorted[0];
  const bounds = [...new Set([0, ...BREAKPOINTS, ...sorted.map((slot) => slot.from)])].sort(
    (first, second) => first - second,
  );
  const slots: Slot[] = [];
  for (const [index, from] of bounds.entries()) {
    const top = (bounds[index + 1] ?? WIDEST_SCREEN + 1) - 1;
    const entry = entryAt(from);
    if (entry === undefined) {
      continue;
    }
    const box = measure(entry.order.width, top);
    if (box <= 0) {
      throw new LayoutError(`"${entry.order.width}" is no width at a ${top}px screen.`);
    }
    const width = Math.ceil(box);
    const height = Math.round(width / parseRatio(entry.order.ratio));
    const previous = slots.at(-1);
    if (previous?.width === width && previous.height === height) {
      continue;
    }
    slots.push({
      ...(from === 0 ? {} : { media: `(min-width: ${from / ROOT_FONT_SIZE}em)` }),
      width,
      height,
    });
  }
  return slots.reverse();
}

// The resizer and Unsplash read the same crop parameters: the window of the box's shape, divided by the zoom, centred
// on the focus point and kept inside the picture.
function cropOf(focus: [number, number] | undefined, zoom: number | undefined): Record<string, string> {
  if (focus === undefined && zoom === undefined) {
    return {};
  }
  const [across, down] = (focus ?? [0.5, 0.5]).map((value) => String(Math.min(1, Math.max(0, value))));
  const scale = Math.min(MAX_ZOOM, Math.max(1, zoom ?? 1));
  return {
    crop: "focalpoint",
    "fp-x": across ?? "0.5",
    "fp-y": down ?? "0.5",
    ...(scale === 1 ? {} : { "fp-z": String(scale) }),
  };
}

export function sizerOf(src: string, focus: [number, number] | undefined, zoom: number | undefined): Sizer | undefined {
  const crop = cropOf(focus, zoom);
  const sized =
    (base: URL, quality: Record<Format, string> | undefined) =>
    (width: number, height: number, format: Format, density = 1) => {
      const url = new URL(base);
      const parameters: [string, string][] = [
        ["w", String(width)],
        ["h", String(height)],
        ...(density === 1 ? [] : [["dpr", String(density)] satisfies [string, string]]),
        ["fit", "crop"],
        ["fm", format],
        ...(quality === undefined ? [] : [["q", quality[format]] satisfies [string, string]]),
        ...Object.entries(crop),
      ];
      for (const [name, value] of parameters) {
        url.searchParams.set(name, value);
      }
      return url.origin === "http://site" ? `${url.pathname}${url.search}` : url.href;
    };
  if (isUpload(src)) {
    return sized(new URL(picturePath(src), "http://site"), undefined);
  }
  if (isUnsplash(src)) {
    return sized(new URL(src), UNSPLASH_QUALITY);
  }
  if (LIVE || (src.startsWith("/") && !src.startsWith("//"))) {
    return undefined;
  }
  throw new Error(`Picture src "${src}" is neither a picture the image tool gave nor a path of the site's own.`);
}

// A layout that does not read is a fault of the code: said at once while the page is written, never a
// broken page for a visitor.
export function slotsOf(layout: SlotOrder[]): Slot[] {
  try {
    return readLayout(layout);
  } catch (error) {
    if (!LIVE || !(error instanceof LayoutError)) {
      throw error;
    }
    console.error(`A picture's layout does not read: ${error.message}`);
    return [UNREAD_LAYOUT];
  }
}
