import { UPLOAD_KEY } from "./uploads.constants.ts";

const UPLOAD = new RegExp(`^${UPLOAD_KEY}$`);
// A host under unsplash.com, which serves photographs: the bare name is its website, whose addresses are pages.
const UNSPLASH = /^https:\/\/(?:[a-z0-9-]+\.)+unsplash\.com(?::\d+)?\//i;

export const isUpload = (value: string): boolean => UPLOAD.test(value);
export const isUnsplash = (src: string): boolean => UNSPLASH.test(src);

// Where the site answers a stored picture, before the sizes a page asks for.
export const picturePath = (key: string): string => `/images/${key}`;
