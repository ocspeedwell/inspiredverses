import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,Clock} from 'lucide-react';
import {ArticleSummary,articleDate} from '@/lib/article-shared';
export function ArticleMeta({article}:{article:ArticleSummary}){
 return <div className="journal-meta">{article.published_at&&<span><CalendarDays size={14}/>{articleDate(article.published_at)}</span>}<span><Clock size={14}/>{article.minutes} min read</span></div>;
}
export function ArticleCard({article}:{article:ArticleSummary}){
 return <article className="journal-card"><div className="journal-card-top"><span className="journal-category">{article.category}</span>{article.scripture&&<span className="journal-scripture">{article.scripture}</span>}</div><h3><Link href={'/inspiration/'+article.slug}>{article.title}</Link></h3><p>{article.excerpt}</p><div className="journal-card-foot"><ArticleMeta article={article}/><Link href={'/inspiration/'+article.slug} aria-label={'Read '+article.title} className="journal-arrow"><ArrowRight size={20}/></Link></div></article>
}
export function HomeJournal({articles}:{articles:ArticleSummary[]}){
 const feature=articles[0],other=articles.slice(1);
 if(!feature)return null;
 return <section className="home-journal" id="daily-inspiration"><div className="container"><div className="journal-heading"><div><div className="journal-label"><BookOpen size={16}/> The Inspired Word</div><h2>Inspired Verses Daily</h2><p>Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life.</p></div><Link className="journal-all" href="/inspiration">Explore all articles <ArrowRight size={19}/></Link></div><div className="journal-home-grid"><article className="journal-feature"><div className="journal-feature-inner"><div className="journal-label">{feature.collection?'From the reflection collection':'Latest article'}</div><span className="journal-category">{feature.category}{feature.scripture?' / '+feature.scripture:''}</span><h3><Link href={'/inspiration/'+feature.slug}>{feature.title}</Link></h3><p>{feature.excerpt}</p><div className="journal-byline">{feature.author}</div><ArticleMeta article={feature}/><Link className="btn gold" href={'/inspiration/'+feature.slug}>Read the reflection <ArrowRight size={17}/></Link></div></article><div className="journal-side">{other.length?other.map(article=><ArticleCard key={article.slug} article={article}/>):<div className="journal-card journal-follow"><BookOpen size={32}/><h3>Keep returning to the Word.</h3><p>Explore the reflection collection and discover more messages of encouragement.</p><Link className="text-link" href="/inspiration">Visit the journal <ArrowRight size={16}/></Link></div>}</div></div></div></section>
}
