import type { BlogPicture } from "../../../blog/blog.schema.ts";
import { joinClasses } from "../../react.helpers.ts";
import { Picture } from "../../picture/picture.tsx";
import { ratioOf } from "../blog.helpers.ts";
import { BlogStyle } from "../blog-style/blog-style.tsx";
import type { Width } from "../blog.types.ts";

export function BlogFigure({
  picture,
  widths,
  caption,
  className,
}: {
  picture: BlogPicture;
  widths: Width[];
  caption?: string | null;
  className?: string | undefined;
}) {
  return (
    <>
      <BlogStyle />
      <figure className={joinClasses("blog-figure", className)}>
        <Picture
          src={picture.src}
          alt={picture.alt}
          focus={picture.focus}
          zoom={picture.zoom}
          layout={widths.map((entry) => ({ ...entry, ratio: ratioOf(picture) }))}
        />
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
    </>
  );
}
