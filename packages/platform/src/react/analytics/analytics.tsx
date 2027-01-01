import { analyticsScript } from "../../server/analytics/analytics.ts";

// The audience measurement's script, where components render on the server alone. A framework that renders them in
// the browser too puts `analyticsScript()` of the server entry in its page's head, from its server code.
export function Analytics() {
  const script = analyticsScript();
  return script === undefined ? null : <script {...script} />;
}
