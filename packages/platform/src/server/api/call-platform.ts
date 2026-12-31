const WRITE_TIMEOUT_MS = 8000;

export type PlatformCall =
  | { ok: true; response: Response; body: unknown }
  | { ok: false; reason: "unconfigured" | "timeout" | "network" };

// A write to one of the platform's doors, from the site's server: the answer and its JSON body, or why none came. A
// body that cannot be read is undefined: the caller reads it with its schema, and what does not fit is a failure.
export async function callPlatform(
  door: { url: string; key: string } | undefined,
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<PlatformCall> {
  if (door === undefined) {
    return { ok: false, reason: "unconfigured" };
  }
  let response: Response;
  try {
    response = await fetch(`${door.url}/${path}`, {
      method,
      headers: {
        authorization: `Bearer ${door.key}`,
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
      signal: AbortSignal.timeout(WRITE_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return { ok: false, reason: timedOut ? "timeout" : "network" };
  }
  const answer: unknown = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  return { ok: true, response, body: answer };
}
