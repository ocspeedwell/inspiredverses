import {NextRequest,NextResponse} from 'next/server';
import {createHmac} from 'node:crypto';
import {staffDb} from '@/lib/staff-db';
import {isAnalyticsPath,sources} from '@/lib/analytics-shared';
import {projects} from '@/lib/content';
import {publicArticle} from '@/lib/articles';
import {SITE_URL} from '@/lib/seo';
export const runtime='nodejs';
const response=(status:number)=>new NextResponse(null,{status,headers:{'Cache-Control':'no-store'}});
function cityName(value:string|null){
 if(!value)return '';
 try{const city=decodeURIComponent(value).trim();return /^[\p{L}\p{M}\p{N} .,'’()-]{1,100}$/u.test(city)?city:'';}catch{return '';}
}
export async function POST(req:NextRequest){
 if(process.env.VERCEL_ENV!=='production'||req.headers.get('origin')!==SITE_URL||req.headers.get('sec-fetch-site')==='cross-site')return response(403);
 if(req.headers.get('dnt')==='1'||req.headers.get('sec-gpc')==='1')return response(204);
 const ua=req.headers.get('user-agent')||'';
 if(!ua||/bot|crawler|spider|headless|preview|curl|wget/i.test(ua))return response(204);
 const salt=process.env.RATE_LIMIT_SALT;
 if(!salt||salt.length<32)return response(503);
 try{
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length')||0)>1024)return response(400);
  const raw=await req.text();if(raw.length>1024)return response(413);
  const p=JSON.parse(raw);
  if(!p||typeof p.path!=='string'||!isAnalyticsPath(p.path)||typeof p.session!=='string'||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(p.session)||!sources.includes(p.source))return response(400);
  if(p.path.startsWith('/projects/')&&!projects.some(x=>'/projects/'+x.slug===p.path))return response(204);
  if(p.path.startsWith('/inspiration/')&&!await publicArticle(p.path.split('/')[2]))return response(204);
  const day=new Date(Date.now()+3600000).toISOString().slice(0,10);
  const hash=(kind:string,value:string)=>createHmac('sha256',salt).update(day+':'+kind+':'+value).digest('hex');
  const session=hash('session',p.session.toLowerCase());
  const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  const rate=hash('rate',ip||p.session);
  const rawCountry=req.headers.get('x-vercel-ip-country')||'';
  const country=/^[A-Z]{2}$/.test(rawCountry)?rawCountry:'Unknown';
  const city=cityName(req.headers.get('x-vercel-ip-city'));
  const device=/ipad|tablet|android(?!.*mobile)/i.test(ua)?'Tablet':/mobile|iphone|android/i.test(ua)?'Mobile':'Desktop / other';
  const db=staffDb();
  await db.query(`WITH rate_gate AS (
    INSERT INTO ivi_analytics_seen(day,kind,token) VALUES($1::date,'rate',$2)
    ON CONFLICT(day,kind,token) DO UPDATE SET hits=ivi_analytics_seen.hits+1 WHERE ivi_analytics_seen.hits<2000 RETURNING hits
   ), session_gate AS (
    INSERT INTO ivi_analytics_seen(day,kind,token) SELECT $1::date,'session',$3 FROM rate_gate WHERE true
    ON CONFLICT(day,kind,token) DO UPDATE SET hits=ivi_analytics_seen.hits+1 WHERE ivi_analytics_seen.hits<200 RETURNING hits
   ), metrics AS (
    SELECT metric,dimension FROM session_gate CROSS JOIN LATERAL (VALUES
     ('views','all',true),('sessions','all',hits=1),('page',$4::text,true),
     ('article',$4::text,$4 LIKE '/inspiration/%'),('article_views','all',$4 LIKE '/inspiration/%'),('country',$5::text,true),
     ('city',$6::text,$6<>''),('device',$7::text,true),('source',$8::text,hits=1),
     ('give','all',$4='/give'),('contact','all',$4='/contact'),('partner_intent','all',$4='/contact' AND $9::boolean)
    ) AS m(metric,dimension,enabled) WHERE enabled
   ), prune_keys AS (
    DELETE FROM ivi_analytics_seen WHERE day<$1::date-2
   ), prune_counts AS (
    DELETE FROM ivi_analytics_daily WHERE day<$1::date-365
   )
   INSERT INTO ivi_analytics_daily(day,metric,dimension,count)
    SELECT $1::date,metric,dimension,1 FROM metrics ORDER BY metric,dimension
    ON CONFLICT(day,metric,dimension) DO UPDATE SET count=ivi_analytics_daily.count+1`,[day,rate,session,p.path,country,country!=='Unknown'&&city?country+' | '+city:'',device,p.source,p.partnerIntent===true]);
  return response(204);
 }catch{return response(503);}
}
