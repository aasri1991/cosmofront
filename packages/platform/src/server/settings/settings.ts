// What the platform hands each stage of a site, read when a call needs it: the stage's process gets them at start.
const read = (name: string): string | undefined => {
  const value = process.env[name];
  return value === undefined || value === "" ? undefined : value;
};

const address = (name: string): string | undefined => {
  const value = read(name);
  return value !== undefined && URL.canParse(value) ? value.replace(/\/+$/, "") : undefined;
};

export const settings = {
  stage: (): "draft" | "live" | undefined => {
    const stage = read("COSMOFRONT_STAGE");
    return stage === "draft" || stage === "live" ? stage : undefined;
  },
  siteUrl: () => address("SITE_URL"),
  imagesUrl: () => address("COSMOFRONT_IMAGES_URL"),
  filesUrl: () => address("COSMOFRONT_FILES_URL"),
  blog: () => {
    const url = address("COSMOFRONT_BLOG_URL");
    const key = read("COSMOFRONT_BLOG_KEY");
    return url === undefined || key === undefined ? undefined : { url, key };
  },
  mail: () => {
    const url = address("COSMOFRONT_MAIL_URL");
    const key = read("COSMOFRONT_MAIL_KEY");
    return url === undefined || key === undefined ? undefined : { url, key };
  },
  analytics: () => {
    const script = address("ANALYTICS_SCRIPT_URL");
    const site = read("ANALYTICS_SITE_ID");
    return script === undefined || site === undefined ? undefined : { script, site };
  },
};
