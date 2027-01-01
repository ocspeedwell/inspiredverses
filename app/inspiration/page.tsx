import Link from 'next/link';
import {ArrowRight,BookOpen,Search} from 'lucide-react';
import {articleArchive} from '@/lib/articles';
import {categories,collection,summarize} from '@/lib/article-shared';
import {ArticleCard} from '@/components/article-cards';
export const dynamic='force-dynamic';
import {pageMetadata} from '@/lib/seo';
export async function generateMetadata({searchParams}:{searchParams:Promise<Params>}) {
 const p=await searchParams, n=Number(p.page||'1');
 const page=Number.isSafeInteger(n)&&n>0?Math.min(n,1000):1;
 const filtered=Boolean(p.q||p.category);
 const meta=pageMetadata('/inspiration'+(!filtered&&page>1?'?page='+page:''),'Daily Christian Devotionals & Bible Reflections'+(page>1&&!filtered?' | Page '+page:''),'Read The Inspired Word: daily Christian devotionals, Bible reflections and biblical wisdom for faith, hope, purpose, relationships and Christian living.');
 return filtered?{...meta,robots:{index:false,follow:true}}:meta;
}
type Params={page?:string;category?:string;q?:string};
export default async function Inspiration({searchParams}:{searchParams:Promise<Params>}){
 const p=await searchParams;
 const cat=typeof p.category==='string'&&categories.includes(p.category as typeof categories[number])?p.category:'';
 const q=typeof p.q==='string'?p.q.trim().slice(0,100):'';
 const n=Number(p.page||'1'),page=Number.isSafeInteger(n)&&n>0?Math.min(n,1000):1;
 const result=await articleArchive(page,cat,q),href=(i:number)=>'/inspiration?'+new URLSearchParams({...cat?{category:cat}:{},...q?{q}:{},page:String(i)}).toString();
 const archive=collection.filter(a=>(!cat||cat===a.category)&&(!q||(a.title+' '+a.excerpt+' '+a.scripture).toLowerCase().includes(q.toLowerCase())));
 return <main><section className="journal-hero"><div className="container"><div className="journal-label"><BookOpen size={18}/> The Inspired Word</div><h1>Inspired Verses <em>Daily.</em></h1><p>Words for the soul. Wisdom for the journey. Find encouragement, truth and thoughtful perspectives to carry into your day.</p></div></section><section className="journal-archive section"><div className="container"><form className="journal-filter" action="/inspiration"><label className="journal-search"><Search size={19}/><input name="q" defaultValue={q} maxLength={100} placeholder="Search articles, topics or scripture" aria-label="Search articles"/></label><label className="journal-select"><span>Topic</span><select aria-label="Article topic" name="category" defaultValue={cat}><option value="">All topics</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label><button className="btn" type="submit">Search</button>{(q||cat)&&<Link className="text-link" href="/inspiration">Clear</Link>}</form><div className="journal-heading archive-title"><div><h2>{q||cat?'Search results':'Latest articles'}</h2><p>{result.total?result.total+' published '+(result.total===1?'article':'articles'):'New inspired articles will appear here as they are published.'}</p></div></div>{result.articles.length?<div className="journal-archive-grid">{result.articles.map(article=><ArticleCard key={article.slug} article={article}/>)}</div>:<div className="journal-empty"><BookOpen size={30}/><h3>{q||cat?'No published articles match your search.':'The daily journal is ready.'}</h3><p>{q||cat?'Try another topic or search term.':'Explore the existing short reflections below while new articles are being prepared.'}</p></div>}{result.total>9&&<nav aria-label="Article archive pages" className="journal-pagination">{page>1&&<Link href={href(page-1)} className="btn outline">Previous</Link>}<span>Page {page} of {Math.ceil(result.total/9)}</span>{page*9<result.total&&<Link href={href(page+1)} className="btn outline">Next <ArrowRight size={15}/></Link>}</nav>}{Boolean(archive.length)&&page===1&&<div className="journal-collection"><div className="journal-heading archive-title"><div><h2>From the reflection collection</h2><p>Short scriptural reflections already part of Inspired Verses International.</p></div></div><div className="journal-archive-grid">{archive.map(article=><ArticleCard key={article.slug} article={summarize(article)}/>)}</div></div>}</div></section></main>;
}
