import { UPLOAD_KEY } from "../../uploads/uploads.constants.ts";
import { settings } from "../settings/settings.ts";

const PICTURE_PATH = new RegExp(`^/images/(${UPLOAD_KEY})$`);
// A document's and a video file's address is also their path where Cosmofront keeps them. They are known by their
// folder and key alone, whatever the kind of file: a new kind is refused or served where they are kept, not here.
const FILE_PATHS = [
  new RegExp(`^/files/${UPLOAD_KEY}\\.[a-z0-9]+$`),
  new RegExp(`^/videos/${UPLOAD_KEY}/[a-z0-9-]+\\.[a-z0-9]+$`),
];
// What the resizer reads; anything else a visitor adds to a picture's address is dropped.
const PICTURE_PARAMETERS = ["w", "h", "dpr", "fit", "fm", "crop", "fp-x", "fp-y", "fp-z"];

// Where a stored picture, document or video file the site answers at `/images/<key>`, `/files/<key>.<kind>` or
// `/videos/<key>/<file>.<kind>` is fetched from; undefined for any other address, which the site serves itself. The
// site's proxy rewrites to it.
export function uploadAddress(url: URL): URL | undefined {
  const picture = PICTURE_PATH.exec(url.pathname)?.[1];
  const images = settings.imagesUrl();
  if (picture !== undefined && images !== undefined) {
    const address = new URL(`${images}/${picture}`);
    for (const name of PICTURE_PARAMETERS) {
      const value = url.searchParams.get(name);
      if (value !== null) {
        address.searchParams.set(name, value);
      }
    }
    return address;
  }
  const files = settings.filesUrl();
  if (files !== undefined && FILE_PATHS.some((path) => path.test(url.pathname))) {
    return new URL(`${files}${url.pathname}`);
  }
  return undefined;
}
