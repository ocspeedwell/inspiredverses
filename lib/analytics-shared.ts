export const ANALYTICS_PREF='ivi-analytics-v1';
export const ANALYTICS_SESSION='ivi-analytics-session-v1';
export const ANALYTICS_CHANGE='ivi-analytics-change';
export const sources=['Direct / unknown','Google','Bing','Other search','Social media','Other website','Internal'] as const;
export const publicPaths=new Set(['/','/about','/inspiration','/projects','/partner','/give','/contact','/shop','/stewardship','/privacy']);
export function isAnalyticsPath(path:string){
 return publicPaths.has(path)||/^\/(?:inspiration|projects)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)&&path.length<=120;
}
export function trafficSource(referrer:string):typeof sources[number] {
 if(!referrer)return 'Direct / unknown';
 try{
  const host=new URL(referrer).hostname.toLowerCase().replace(/^www\./,'');
  if(host==='inspiredverses.com'||host.endsWith('.inspiredverses.com')||host==='inspiredverses.vercel.app')return 'Internal';
  if(/^google\.[a-z.]+$/.test(host))return 'Google';
  if(host==='bing.com'||host.endsWith('.bing.com'))return 'Bing';
  if(/(^|\.)(duckduckgo\.com|search\.yahoo\.com|yandex\.com|brave\.com)$/.test(host))return 'Other search';
  if(/(^|\.)(facebook\.com|fb\.com|instagram\.com|whatsapp\.com|x\.com|twitter\.com|tiktok\.com|linkedin\.com|youtube\.com|t\.me|threads\.net)$/.test(host))return 'Social media';
  return 'Other website';
 }catch{return 'Direct / unknown';}
}
