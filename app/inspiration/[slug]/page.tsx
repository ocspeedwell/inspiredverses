import type { Metadata } from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,BookOpen} from 'lucide-react';
import {publicArticle,latestArticles} from '@/lib/articles';
import {summarize} from '@/lib/article-shared';
import {ArticleMeta,ArticleCard} from '@/components/article-cards';
import {ArticleShare} from '@/components/article-share';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params,a=await publicArticle(slug);
 if(!a)return {title:'Article not found',robots:{index:false,follow:false}};
 return {title:a.title,description:a.excerpt,openGraph:{type:'article',title:a.title,description:a.excerpt,authors:[a.author],...(a.published_at?{publishedTime:a.published_at}:{})}};
}
export default async function Article({params}:Props){
 const {slug}=await params,a=await publicArticle(slug);if(!a)notFound();
 const recent=(await latestArticles(4)).filter(x=>x.slug!==a.slug).slice(0,3);
 return <main className="journal-reading"><div className="container"><Link href="/inspiration" className="journal-back"><ArrowLeft size={17}/> All inspired articles</Link><header className="journal-article-header"><div className="journal-label"><BookOpen size={17}/> {a.collection?'Reflection collection':'Inspired Verses Daily'}</div><span className="journal-category">{a.category}</span><h1>{a.title}</h1>{a.excerpt!==a.body&&<p className="journal-dek">{a.excerpt}</p>}<div className="journal-author"><div className="journal-author-mark"><BookOpen size={23}/></div><div><strong>{a.author}</strong><ArticleMeta article={summarize(a)}/></div></div></header><div className="journal-article-body">{a.scripture&&<aside className="journal-verse"><BookOpen size={22}/><span>Scripture reference</span><strong>{a.scripture}</strong></aside>}{a.body.split(/\n\s*\n/).filter(Boolean).map((para,i)=><p key={i}>{para}</p>)}<ArticleShare title={a.title}/><div className="journal-end-note"><h3>Let your faith inspire action.</h3><p>Discover the work of Inspired Verses International and help us bring hope to others.</p><Link href="/projects" className="text-link">Explore our mission <ArrowRight size={17}/></Link></div></div>{recent.length>0&&<section className="journal-related"><h2>Continue reading</h2><div className="journal-archive-grid">{recent.map(article=><ArticleCard key={article.slug} article={article}/>)}</div></section>}</div></main>
}
