import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';
import { projects } from '@/lib/content';
import { sitemapArticles } from '@/lib/articles';
export const revalidate=60;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const articles=await sitemapArticles();
 return [
  ...['/','/about','/inspiration','/projects','/partner','/give','/stewardship','/contact','/shop','/privacy'].map(path=>({url:absoluteUrl(path)})),
  ...projects.map(p=>({url:absoluteUrl('/projects/'+p.slug)})),
  ...articles.map(a=>({url:absoluteUrl('/inspiration/'+a.slug),...(a.updated_at?{lastModified:a.updated_at}:{})}))
 ];
}
