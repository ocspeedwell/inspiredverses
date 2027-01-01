import type { Metadata } from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {publicArticle,latestArticles} from '@/lib/articles';
import {DevotionalHeader,DevotionalBody,DevotionalFooter} from '@/components/devotional-content';
import {ArticleCard} from '@/components/article-cards';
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
 return <main className="journal-reading"><div className="container"><Link href="/inspiration" className="journal-back"><ArrowLeft size={17}/> All inspired articles</Link><div className="journal-article-header"><DevotionalHeader entry={a}/></div><div className="journal-article-body"><DevotionalBody body={a.body}/><DevotionalFooter entry={a}/><ArticleShare title={a.title}/><div className="journal-end-note"><h3>Let your faith inspire action.</h3><p>Discover the work of Inspired Verses International and help us bring hope to others.</p><Link href="/projects" className="text-link">Explore our mission <ArrowRight size={17}/></Link></div></div>{recent.length>0&&<section className="journal-related"><h2>Continue reading</h2><div className="journal-archive-grid">{recent.map(article=><ArticleCard key={article.slug} article={article}/>)}</div></section>}</div></main>
}
