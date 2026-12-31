// The fields of a JSON answer, none when it holds no object.
export const recordOf = (body: unknown): Record<string, unknown> =>
  typeof body === "object" && body !== null ? { ...body } : {};
