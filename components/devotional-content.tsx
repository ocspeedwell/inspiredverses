import {Fragment,ReactNode} from 'react';
import {BookOpen} from 'lucide-react';
import {BrandMark} from '@/components/brand';
import {articleBlocks} from '@/lib/devotional-format';
import {readingMinutes} from '@/lib/article-shared';

// React renders all source text as escaped text nodes. Only these formatting
// elements are allowed, so pasted HTML and scripts cannot execute.
function Inline({text}:{text:string}){
 const pieces=text.split(/(\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
 return <>{pieces.map((p,i):ReactNode=>p.startsWith('***')&&p.endsWith('***')&&p.length>6?<strong key={i}><em>{p.slice(3,-3)}</em></strong>:p.startsWith('**')&&p.endsWith('**')&&p.length>4?<strong key={i}>{p.slice(2,-2)}</strong>:p.startsWith('*')&&p.endsWith('*')&&p.length>2?<em key={i}>{p.slice(1,-1)}</em>:<Fragment key={i}>{p}</Fragment>)}</>;
}
function Lines({text}:{text:string}){return <>{text.split('\n').map((line,i)=><Fragment key={i}>{i>0&&<br/>}<Inline text={line}/></Fragment>)}</>}
export function DevotionalBody({body}:{body:string}){
 return <div className="devotional-copy">{articleBlocks(body).map((b,i)=>{
  if(b.kind==='rule')return <hr key={i}/>;
  if(b.kind==='heading')return (b.level||1)>3?<h3 key={i}><Inline text={b.text}/></h3>:<h2 key={i}><Inline text={b.text}/></h2>;
  if(b.kind==='quote')return <blockquote className="devotional-quote" key={i}><Lines text={b.text}/></blockquote>;
  if(b.kind==='list'){const Tag=b.ordered?'ol':'ul';return <Tag key={i}>{b.items.map((item,j)=><li key={j}><Inline text={item}/></li>)}</Tag>}
  return <p key={i}><Lines text={b.text}/></p>;
 })}</div>
}
type Entry={title:string;author:string;category:string;scripture:string;body:string;published_at:string|null;collection?:boolean};
const fullDate=(v:string)=>new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos'}).format(new Date(v));
const formatName=(category:string)=>category==='Faith & devotion'?'Daily Devotional':category;
export function DevotionalHeader({entry}:{entry:Entry}){
 return <header className="devotional-heading">
  <div className="devotional-masthead"><BrandMark/><div><span className="devotional-kicker">THE INSPIRED WORD</span><div className="devotional-journal-name">Inspired Verses <em>Daily</em></div><p>Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life.</p></div></div>
  <div className="devotional-edition">{entry.published_at?<>{fullDate(entry.published_at)} <span aria-hidden="true">|</span> </>:null}{entry.collection?'Reflection collection':formatName(entry.category)}</div>
  <h1>{entry.title||'Article title'}</h1>
  <div className="devotional-byline"><strong>By {entry.author||'Author'}</strong><span>{readingMinutes(entry.body)} min read</span></div>
  {entry.scripture&&<aside className="devotional-scripture"><BookOpen size={20}/><div><span>Today's Scripture</span><strong>{entry.scripture}</strong></div></aside>}
 </header>;
}
export function DevotionalFooter({entry}:{entry:Entry}){
 const year=entry.published_at?new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Africa/Lagos'}).format(new Date(entry.published_at)):null;
 return <footer className="devotional-signoff"><strong>THE INSPIRED WORD <span>|</span> Inspired Verses Daily</strong><p>Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life.</p>{year&&<small>© {year} {entry.author}.</small>}</footer>;
}
