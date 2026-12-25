// Product catalogue + news. Copy samples from <skill>/templates/content/ and replace all of them.
// Spec values come from the client's spec sheet. Company claims (MOQ, certificates, lead time)
// stay in facts.json and are read through src/lib/facts.ts.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const image = z.object({ src: z.string().startsWith('/'), alt: z.string().min(5), width: z.number(), height: z.number() });
const spec = z.object({ name: z.string(), value: z.coerce.string(), unit: z.string().optional(), method: z.string().optional() });
const faq = z.array(z.object({ question: z.string(), answer: z.string() })).default([]);
const seo = { seoTitle: z.string().max(60).optional(), seoDescription: z.string().max(155) };

/** File path is the URL: src/content/categories/ball-valves.md → /products/ball-valves/ */
const categories = defineCollection({
  loader: glob({ base: './src/content/categories', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    /** Answer-first: one self-contained sentence naming the company or product. */
    summary: z.string(),
    image: image.optional(),
    /** Spec names shown as columns in the model table. */
    columns: z.array(z.string()).max(6).default([]),
    faq,
    order: z.number().default(100),
    draft: z.boolean().default(false),
    ...seo,
  }),
});

/** src/content/products/ball-valves/bv-100.md → /products/ball-valves/bv-100/ */
const products = defineCollection({
  loader: glob({ base: './src/content/products', pattern: '*/*.md' }),
  schema: z.object({
    title: z.string(),
    model: z.string(),
    summary: z.string(),
    image: image.optional(),
    material: z.string().optional(),
    specs: z.array(spec).min(1),
    applications: z.array(z.string()).default([]),
    /** PDF under public/, e.g. /downloads/bv-100.pdf */
    datasheet: z.string().startsWith('/').optional(),
    faq,
    order: z.number().default(100),
    draft: z.boolean().default(false),
    ...seo,
  }),
});

/** src/content/news/2026-01-15-new-test-bench.md → /news/2026-01-15-new-test-bench/ */
const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().optional(),
    image: image.optional(),
    draft: z.boolean().default(false),
    ...seo,
  }),
});

export const collections = { categories, products, news };
