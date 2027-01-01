import 'server-only';
import {unstable_cache} from 'next/cache';
import {staffDb} from '@/lib/staff-db';
import {Article,ArticleSummary,collection,summarize} from '@/lib/article-shared';
export const ARTICLE_TAG='inspired-articles';
const columns='id,slug,title,excerpt,body,category,scripture,author,status,published_at,updated_at';
const iso=(value:unknown)=>value?(value instanceof Date?value:new Date(String(value))).toISOString():null;
export function mapArticle(row:Record<string,unknown>):Article{return {id:String(row.id),slug:String(row.slug),title:String(row.title),excerpt:String(row.excerpt),body:String(row.body),category:String(row.category),scripture:String(row.scripture||''),author:String(row.author),status:row.status==='published'?'published':'draft',published_at:iso(row.published_at),updated_at:iso(row.updated_at)};}
const queryLatest=unstable_cache(async(limit:number)=>{
 const r=await staffDb().query(`SELECT ${columns} FROM inspired_articles WHERE status='published' AND published_at<=now() ORDER BY published_at DESC,slug LIMIT $1`,[limit]);
 return r.rows.map(r=>summarize(mapArticle(r)));
},['article-latest'],{revalidate:60,tags:[ARTICLE_TAG]});
export async function latestArticles(limit=3):Promise<ArticleSummary[]>{
 try{const live=await queryLatest(limit);return live.length?live:collection.slice(0,limit).map(summarize);}catch{return collection.slice(0,limit).map(summarize);}
}
const queryArchive=unstable_cache(async(page:number,category:string,search:string)=>{
 const size=9;
 const where="WHERE status='published' AND published_at<=now() AND ($1='' OR category=$1) AND ($2='' OR strpos(lower(title||' '||excerpt||' '||scripture||' '||author||' '||body),lower($2))>0)";
 const db=staffDb(),args=[category,search];
 const [count,rows]=await Promise.all([db.query('SELECT count(*) AS count FROM inspired_articles '+where,args),db.query(`SELECT ${columns} FROM inspired_articles ${where} ORDER BY published_at DESC,slug LIMIT $3 OFFSET $4`,[...args,size,(page-1)*size])]);
 return {total:Number(count.rows[0].count),articles:rows.rows.map(r=>summarize(mapArticle(r)))};
},['article-archive'],{revalidate:60,tags:[ARTICLE_TAG]});
export async function articleArchive(page:number,category:string,search:string){
 try{return await queryArchive(page,category,search);}catch{return {total:0,articles:[] as ArticleSummary[]};}
}
const queryArticle=unstable_cache(async(slug:string)=>{
 const r=await staffDb().query(`SELECT ${columns} FROM inspired_articles WHERE slug=$1 AND status='published' AND published_at<=now() LIMIT 1`,[slug]);
 return r.rows[0]?mapArticle(r.rows[0]):null;
},['article-detail'],{revalidate:60,tags:[ARTICLE_TAG]});
export async function publicArticle(slug:string):Promise<Article|null>{
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length>100)return null;
 const original=collection.find(a=>a.slug===slug);if(original)return original;
 try{return await queryArticle(slug);}catch{return null;}
}
export async function editorArticles(page:number,edit:string|undefined){
 const db=staffDb(),size=20;
 const [count,r,selected]=await Promise.all([db.query('SELECT count(*) AS count FROM inspired_articles'),db.query(`SELECT ${columns} FROM inspired_articles ORDER BY updated_at DESC,slug LIMIT $1 OFFSET $2`,[size,(page-1)*size]),edit&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(edit)?db.query(`SELECT ${columns} FROM inspired_articles WHERE id=$1`,[edit]):Promise.resolve(null)]);
 return {total:Number(count.rows[0].count),articles:r.rows.map(mapArticle),selected:selected?.rows[0]?mapArticle(selected.rows[0]):null};
}

const querySitemapArticles=unstable_cache(async()=>{
 const r=await staffDb().query("SELECT slug, published_at, updated_at FROM inspired_articles WHERE status='published' AND published_at<=now() ORDER BY published_at DESC, slug LIMIT 49000");
 return r.rows.map(row=>({slug:String(row.slug),updated_at:iso(row.updated_at)||iso(row.published_at)})).filter(row=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug)&&row.slug.length<=100);
},['article-sitemap'],{revalidate:60,tags:[ARTICLE_TAG]});
export async function sitemapArticles(){
 const originals=collection.map(a=>({slug:a.slug,updated_at:a.updated_at||a.published_at}));
 try{
  const live=await querySitemapArticles();
  return [...originals,...live.filter(a=>!originals.some(b=>b.slug===a.slug))];
 }catch{return originals;}
}
