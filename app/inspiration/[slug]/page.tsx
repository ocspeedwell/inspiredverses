import type { Metadata } from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {publicArticle,latestArticles} from '@/lib/articles';
import {DevotionalHeader,DevotionalBody,DevotionalFooter} from '@/components/devotional-content';
import {ArticleCard} from '@/components/article-cards';
import {ArticleShare} from '@/components/article-share';
import {pageMetadata, SITE_URL, absoluteUrl, organization, jsonLd, breadcrumb, SOCIAL_IMAGE} from '@/lib/seo';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params,a=await publicArticle(slug);
 if(!a)return {title:'Article not found',robots:{index:false,follow:false}};
 const path='/inspiration/'+a.slug;
 const description=a.excerpt || a.body.replace(/\s+/g,' ').slice(0,160);
 const meta=pageMetadata(path,a.title,description);
 return {...meta,authors:[{name:a.author}],openGraph:{type:'article',url:absoluteUrl(path),siteName:organization.name,title:a.title,description,images:[SOCIAL_IMAGE],authors:[a.author],section:a.category,tags:[a.category,...(a.scripture?[a.scripture]:[])],...(a.published_at?{publishedTime:a.published_at}:{}),...(a.updated_at?{modifiedTime:a.updated_at}:{})}};
}
export default async function Article({params}:Props){
 const {slug}=await params,a=await publicArticle(slug);if(!a)notFound();
 const recent=(await latestArticles(4)).filter(x=>x.slug!==a.slug).slice(0,3);
 const path='/inspiration/'+a.slug;
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'Article',headline:a.title,description:a.excerpt,mainEntityOfPage:absoluteUrl(path),url:absoluteUrl(path),inLanguage:'en',articleSection:a.category,author:a.author===organization.name?{'@id':organization['@id']}:{'@type':'Person',name:a.author},publisher:{'@id':SITE_URL+'/#organization'},...(a.published_at?{datePublished:a.published_at}:{}),...(a.updated_at?{dateModified:a.updated_at}:{})},
  breadcrumb([{name:'Home',path:'/'},{name:'Daily Inspiration',path:'/inspiration'},{name:a.title,path}])
 ]};
 return <main className="journal-reading"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/><div className="container"><Link href="/inspiration" className="journal-back"><ArrowLeft size={17}/> All inspired articles</Link><div className="journal-article-header"><DevotionalHeader entry={a}/></div><div className="journal-article-body"><DevotionalBody body={a.body}/><DevotionalFooter entry={a}/><ArticleShare title={a.title}/><div className="journal-end-note"><h3>Let your faith inspire action.</h3><p>Discover the work of Inspired Verses International and help us bring hope to others.</p><Link href="/projects" className="text-link">Explore our mission <ArrowRight size={17}/></Link> <Link href="/give" className="text-link">Support the work <ArrowRight size={17}/></Link></div></div>{recent.length>0&&<section className="journal-related"><h2>Continue reading</h2><div className="journal-archive-grid">{recent.map(article=><ArticleCard key={article.slug} article={article}/>)}</div></section>}</div></main>
}
