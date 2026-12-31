import { z } from "zod";

import { readPlatform } from "../api/read-platform.ts";

const SlugsSchema = z.object({
  articles: z.array(z.object({ slug: z.string(), publishedAt: z.string().nullable(), updatedAt: z.string() })),
  categories: z.array(z.object({ slug: z.string(), path: z.array(z.string()) })),
  authors: z.array(z.object({ slug: z.string() })),
});

export type BlogSlugs = z.infer<typeof SlugsSchema>;

// Every entry of the language a visitor can reach: for the sitemap and the pages built ahead.
export async function listBlogSlugs(locale: string): Promise<BlogSlugs> {
  const answer = await readPlatform("/slugs", { locale });
  if (answer === undefined) {
    throw new Error("The blog answered nothing");
  }
  return SlugsSchema.parse(answer);
}
