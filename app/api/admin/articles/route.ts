import {NextRequest,NextResponse} from 'next/server';
import {revalidateTag,revalidatePath} from 'next/cache';
import {currentStaff} from '@/lib/admin';
import {adminOrigin} from '@/lib/auth';
import {staffDb} from '@/lib/staff-db';
import {categories,collection} from '@/lib/article-shared';
import {ARTICLE_TAG} from '@/lib/articles';
export const runtime='nodejs';
const fail=(status:number,error:string)=>NextResponse.json({error},{status});
const bounded=(value:unknown,min:number,max:number)=>typeof value==='string'&&value.trim().length>=min&&value.trim().length<=max;
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==adminOrigin())return fail(403,'Invalid origin.');
 try{
  const actor=await currentStaff();
  if(!actor?.mfaReady)return fail(401,'Sign in with two-factor authentication.');
  if(actor.role!=='owner')return fail(403,'Only the owner may publish articles.');
  if(Number(req.headers.get('content-length')||0)>250000)return fail(413,'Article is too large.');
  const p=await req.json();
  if(!p||!bounded(p.title,3,180)||!bounded(p.excerpt,10,360)||!bounded(p.body,20,40000)||!bounded(p.author,2,120)||!bounded(p.scripture,0,160)||!categories.includes(p.category)||!['draft','published'].includes(p.status))return fail(400,'Complete the article title, summary, author, topic and body.');
  if(typeof p.slug!=='string'||p.slug.length<3||p.slug.length>100||!(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))||collection.some(x=>x.slug===p.slug))return fail(400,'Choose a unique article URL using lowercase letters, numbers and hyphens.');
  if(p.id!==null&&(typeof p.id!=='string'||!(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(p.id))))return fail(400,'Invalid article ID.');
  let publishAt:string|null=null;
  if(p.status==='published'&&p.schedule){
   if(typeof p.schedule!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(p.schedule))return fail(400,'Choose a valid publication date and time.');
   const d=new Date(p.schedule+':00+01:00');if(!Number.isFinite(d.getTime())||d.getUTCFullYear()<2000||d.getUTCFullYear()>2100)return fail(400,'Invalid publication date.');
   publishAt=d.toISOString();
  }
  const values=[p.slug,p.title.trim(),p.excerpt.trim(),p.body.trim(),p.category,p.scripture.trim(),p.author.trim(),p.status,publishAt,actor.id];
  const db=staffDb();
  let result;
  if(p.id){
   if(typeof p.updated_at!=='string'||!Number.isFinite(Date.parse(p.updated_at)))return fail(400,'Missing article revision.');
   result=await db.query(`WITH saved AS (
     UPDATE inspired_articles SET title=$2,excerpt=$3,body=$4,category=$5,scripture=$6,author=$7,status=$8,
       published_at=CASE WHEN $8='draft' THEN NULL ELSE COALESCE($9::timestamptz,CASE WHEN published_at<=now() THEN published_at ELSE now() END,now()) END,updated_by=$10,updated_at=clock_timestamp()
     WHERE id=$11 AND slug=$1 AND date_trunc('milliseconds',updated_at)=date_trunc('milliseconds',$12::timestamptz)
     RETURNING id,slug,status,published_at,updated_at),
    event AS (INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $10,'article_updated',slug,status FROM saved RETURNING id)
    SELECT * FROM saved`,[...values,p.id,p.updated_at]);
   if(!result.rowCount)return fail(409,'The article was changed elsewhere. Refresh before editing it again.');
  }else{
   result=await db.query(`WITH saved AS (
     INSERT INTO inspired_articles(slug,title,excerpt,body,category,scripture,author,status,published_at,created_by,updated_by)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,CASE WHEN $8='draft' THEN NULL ELSE COALESCE($9::timestamptz,now()) END,$10,$10)
     RETURNING id,slug,status,published_at,updated_at),
    event AS (INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $10,'article_created',slug,status FROM saved RETURNING id)
    SELECT * FROM saved`,values);
  }
  revalidateTag(ARTICLE_TAG);revalidatePath('/');revalidatePath('/inspiration');revalidatePath('/sitemap.xml');revalidatePath('/inspiration/'+p.slug);
  return NextResponse.json({ok:true,...result.rows[0]},{headers:{'Cache-Control':'no-store'}});
 }catch(error){if(typeof error==='object'&&error!==null&&'code' in error&&error.code==='23505')return fail(409,'This article URL is already in use. Choose a different URL.');return fail(503,'The article could not be saved. Please try again.');}
}
