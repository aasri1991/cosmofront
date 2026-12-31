import { UPLOAD_KEY } from "./uploads.constants.ts";

const UPLOAD = new RegExp(`^${UPLOAD_KEY}$`);
const UNSPLASH_ORIGIN = "https://images.unsplash.com/";

export const isUpload = (value: string): boolean => UPLOAD.test(value);
export const isUnsplash = (src: string): boolean => src.startsWith(UNSPLASH_ORIGIN);

// Where the site answers a stored picture, before the sizes a page asks for.
export const picturePath = (key: string): string => `/images/${key}`;
