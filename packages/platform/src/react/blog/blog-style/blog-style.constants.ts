import { COLUMNS_GAP_REM, GALLERY_GAP_REM, GRID_MEDIA } from "../blog.constants.ts";

const columns = (count: number): string => `grid-template-columns: repeat(${count}, minmax(0, 1fr));`;

// In the `base` layer, under a site's own classes and rules: whatever a piece's `className` says wins. Complete by
// itself: it leans on no reset of the site's (a figure's margins, a picture's line gap, a frame's border).
export const BLOG_STYLE = `@layer base {
.blog-columns { display: grid; gap: ${COLUMNS_GAP_REM}rem; }
.blog-gallery { display: grid; gap: ${GALLERY_GAP_REM}rem; ${columns(2)} }
.blog-figure { margin: 0; }
.blog-figure img { display: block; width: 100%; height: auto; }
.blog-video { display: block; width: 100%; height: auto; }
.blog-html { display: contents; }
.blog-embed { position: relative; width: 100%; overflow: hidden; aspect-ratio: 16 / 9; }
.blog-embed[data-provider="spotify"] { aspect-ratio: auto; height: 352px; }
.blog-embed-offer { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 1.5rem; text-align: center; }
.blog-embed-frame { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
@media ${GRID_MEDIA} {
.blog-gallery { ${columns(3)} }
.blog-columns[data-columns="2"] { ${columns(2)} }
.blog-columns[data-columns="3"] { ${columns(3)} }
.blog-columns[data-columns="4"] { ${columns(4)} }
}
}`;
