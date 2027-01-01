import { settings } from "../settings/settings.ts";

// The attributes of the audience measurement's script, as a `<script>` or a framework's head takes them.
export interface AnalyticsScript {
  defer: true;
  src: string;
  "data-website-id": string;
  "data-domains"?: string;
}

// Cookieless audience measurement: it needs no consent, loads after the page, and only once the platform set it up.
// It counts the site's own address alone, never a preview or a copy.
export function analyticsScript(): AnalyticsScript | undefined {
  const analytics = settings.analytics();
  if (analytics === undefined) {
    return undefined;
  }
  const siteUrl = settings.siteUrl();
  return {
    defer: true,
    src: analytics.script,
    "data-website-id": analytics.site,
    ...(siteUrl === undefined ? {} : { "data-domains": new URL(siteUrl).hostname }),
  };
}
