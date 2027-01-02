import type { Metadata } from 'next';

export const SITE_NAME = 'Inspired Verses International';
export const SITE_URL = 'https://inspiredverses.com';
export const SITE_DESCRIPTION = 'A global Christian faith-based initiative founded in Nigeria, sharing daily devotionals and advancing the Gospel through missionary support and compassionate service.';
export const SOCIAL_IMAGE = {url: SITE_URL + '/social-preview', width: 1200, height: 630, alt: 'Inspired Verses International | A Global Christian Faith-Based Initiative'};
export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = absoluteUrl(path);
  return {
    title, description, alternates: {canonical: url},
    openGraph: {type: 'website', siteName: SITE_NAME, locale: 'en_NG', url, title, description, images: [SOCIAL_IMAGE]},
    twitter: {card: 'summary_large_image', title, description, images: [SOCIAL_IMAGE.url]}
  };
}

export const organization = {
  '@type': 'Organization', '@id': SITE_URL + '/#organization',
  name: SITE_NAME, alternateName: 'Inspired Verses',
  url: SITE_URL, description: SITE_DESCRIPTION, email:'hello@inspiredverses.com',
  logo: absoluteUrl('/brand/inspired-verses-mark.png'),
  founder: {'@type': 'Person', name: 'Speedwell Emeka Onyewuotu'}
};

export function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function breadcrumb(items: {name: string; path: string}[]) {
  return {'@type':'BreadcrumbList', itemListElement: items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:absoluteUrl(item.path)}))};
}
