import { settings } from "../../server/settings/settings.ts";

// Cookieless audience measurement: it needs no consent, loads after the page, and only once the platform set it up.
// It counts the site's own address alone, never a preview or a copy.
export function Analytics() {
  const analytics = settings.analytics();
  if (analytics === undefined) {
    return null;
  }
  const siteUrl = settings.siteUrl();
  return (
    <script
      defer
      src={analytics.script}
      data-website-id={analytics.site}
      data-domains={siteUrl === undefined ? undefined : new URL(siteUrl).hostname}
    />
  );
}
