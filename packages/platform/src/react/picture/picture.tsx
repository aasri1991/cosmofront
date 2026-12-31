import { FORMATS, LARGEST_FILE, UNREAD_LAYOUT } from "../../pictures/pictures.constants.ts";
import { sizerOf, slotsOf } from "../../pictures/layout.ts";
import type { SlotOrder } from "../../pictures/pictures.types.ts";

export interface PictureProps {
  // What the image tool gave: a stored picture's key, or an Unsplash photo's address. A path of the site's own is
  // shown as it is.
  src: string;
  alt: string;
  // The box the picture fills, one entry per breakpoint where it changes; the entry without media is the smallest
  // screens'.
  layout: SlotOrder[];
  // The point a crop keeps, across and down, from 0 to 1; a picture read from the blog passes its own, set or not.
  focus?: [number, number] | undefined;
  // How far the crop zooms in around `focus`, from 1 (the whole box) to 3. A path of the site's own is never zoomed.
  zoom?: number | undefined;
  priority?: boolean;
  className?: string;
}

// One file per breakpoint, in AVIF and WebP, at 1x and 2x: the resizer rounds each size to the ones it keeps.
export function Picture({ src, alt, layout, focus, zoom, priority = false, className }: PictureProps) {
  const slots = slotsOf(layout);
  const sizer = sizerOf(src, focus, zoom);
  const smallest = slots.at(-1) ?? UNREAD_LAYOUT;
  const loading = priority ? "eager" : "lazy";
  // A box of another shape than its file crops it again in the browser: around the focus point, not the middle.
  const position = focus === undefined ? undefined : { objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` };
  const fetchPriority = priority ? "high" : "auto";

  if (sizer === undefined) {
    return (
      <picture>
        <img
          src={src}
          width={smallest.width}
          height={smallest.height}
          alt={alt}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          className={className}
          style={position}
        />
      </picture>
    );
  }

  return (
    <picture>
      {slots.flatMap(({ media, width, height }) =>
        FORMATS.map(({ format, type }) => (
          <source
            key={`${media ?? "smallest"}-${format}`}
            media={media}
            type={type}
            srcSet={`${sizer(width, height, format)} 1x, ${sizer(width, height, format, Math.min(2, Math.floor((LARGEST_FILE / width) * 100) / 100))} 2x`}
            width={width}
            height={height}
          />
        )),
      )}
      <img
        src={sizer(smallest.width, smallest.height, "jpg")}
        width={smallest.width}
        height={smallest.height}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={className}
        style={position}
      />
    </picture>
  );
}
