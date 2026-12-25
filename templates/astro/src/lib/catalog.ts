import { getCollection, type CollectionEntry } from 'astro:content';

export type Category = CollectionEntry<'categories'>;
export type Product = CollectionEntry<'products'>;

const byOrder = <T extends { data: { order: number; title: string } }>(a: T, b: T) =>
  a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);

export const categoryOf = (p: Product): string => p.id.split('/')[0];
export const productUrl = (p: Product): string => `/products/${p.id}/`;
export const categoryUrl = (c: Category): string => `/products/${c.id}/`;
export const specOf = (p: Product, name: string): string => {
  const s = p.data.specs.find((x) => x.name === name);
  return s ? [s.value, s.unit].filter(Boolean).join(' ') : '—';
};

export async function getCatalog(): Promise<{ category: Category; products: Product[] }[]> {
  const categories = (await getCollection('categories', ({ data }) => !data.draft)).sort(byOrder);
  const products = (await getCollection('products', ({ data }) => !data.draft)).sort(byOrder);
  const known = new Set(categories.map((c) => c.id));
  const orphans = products.filter((p) => !known.has(categoryOf(p)));
  // A product without a published category would have a dead breadcrumb: fail the build instead.
  if (orphans.length) throw new Error(`Products without a published category file: ${orphans.map((p) => p.id).join(', ')}`);
  return categories.map((category) => ({ category, products: products.filter((p) => categoryOf(p) === category.id) }));
}

export const getNews = async () =>
  (await getCollection('news', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
