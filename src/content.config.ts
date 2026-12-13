import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    // e.g. 'Paper notes', 'Building', 'Idea'
    kind: z.string().default('Notes'),
    // link to the paper / thing the post is about, shown under the title
    source: z.object({ label: z.string(), url: z.string().url() }).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
