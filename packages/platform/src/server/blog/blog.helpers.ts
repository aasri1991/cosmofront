// A category's place, as the platform reads it: its slugs from the top, joined by `/`.
export const trailOf = (slugs: readonly string[] | undefined): string | undefined =>
  slugs === undefined || slugs.length === 0 ? undefined : slugs.join("/");
