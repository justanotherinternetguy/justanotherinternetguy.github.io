import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(),
		tags: z.array(z.enum(['cyber', 'general', 'adventure', 'cornell', 'hackathon'])),
		// For writing with a hand-built page in src/pages: the page's URL. The
		// Markdown file then only lists it with the other posts.
		page: z.string().startsWith('/').optional(),
	}),
});

export const collections = { posts };
