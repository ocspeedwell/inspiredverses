'use client';
import {useState,useRef,FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {Eye,FileText,Send,ClipboardPaste} from 'lucide-react';
import {DevotionalHeader,DevotionalBody,DevotionalFooter} from '@/components/devotional-content';
import {importDevotional,devotionalStarter} from '@/lib/devotional-format';
import {Article,categories,articleSlug,articleDateTime,toWatInput,readingMinutes} from '@/lib/article-shared';
export function ArticleEditor({initial,defaultAuthor}:{initial:Article|null;defaultAuthor:string}){
 const [title,setTitle]=useState(initial?.title||''),[slug,setSlug]=useState(initial?.slug||''),[slugEdited,setSlugEdited]=useState(Boolean(initial)),[excerpt,setExcerpt]=useState(initial?.excerpt||''),[body,setBody]=useState(initial?.body||''),[category,setCategory]=useState(initial?.category||categories[0]),[scripture,setScripture]=useState(initial?.scripture||''),[author,setAuthor]=useState(initial?.author||defaultAuthor),[schedule,setSchedule]=useState(toWatInput(initial?.published_at&&new Date(initial.published_at)>new Date()?initial.published_at:null)),[preview,setPreview]=useState(false),[pending,setPending]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const router=useRouter();
 const [pasted,setPasted]=useState(''),[importNotice,setImportNotice]=useState(''),[importError,setImportError]=useState('');
 const bodyRef=useRef<HTMLTextAreaElement>(null);
 const plannedDate=schedule?new Date(schedule+':00+01:00'):null;
 const previewEntry={title,author,category,scripture,body,published_at:plannedDate&&Number.isFinite(plannedDate.getTime())?plannedDate.toISOString():initial?.published_at||new Date().toISOString()};
 function loadTemplate(){
  setImportNotice('');setImportError('');
  try{
   const parsed=importDevotional(pasted);
   if(!initial&&!slugEdited)setSlug(articleSlug(parsed.title));
   setTitle(parsed.title);setBody(parsed.body);setExcerpt(parsed.excerpt);setScripture(parsed.scripture);setCategory('Faith & devotion');
   if(parsed.author)setAuthor(parsed.author);
   if(parsed.schedule)setSchedule(parsed.schedule);
   setPreview(true);
   setImportNotice('Template imported. Review the title, summary, date and preview before saving or publishing.'+(parsed.schedule?' The imported date uses 12:00 am WAT; adjust the time if needed.':''));
  }catch(e){setImportError(e instanceof Error?e.message:'Unable to import the template.');}
 }
 function format(before:string,after='',linePrefix=false){
  const target=bodyRef.current;if(!target)return;
  const start=target.selectionStart,end=target.selectionEnd,selected=body.slice(start,end);
  const from=linePrefix?body.lastIndexOf('\n',Math.max(0,start)-1)+1:start;
  const original=body.slice(from,end);
  const replacement=linePrefix?original.split('\n').map((line,i)=>before==='1. '?String(i+1)+'. '+line:before+line).join('\n'):before+selected+after;
  const updated=body.slice(0,from)+replacement+body.slice(end);
  if(updated.length>40000)return;
  setBody(updated);
  requestAnimationFrame(()=>{target.focus();target.setSelectionRange(linePrefix?from:from+before.length,linePrefix?from+replacement.length:from+replacement.length-after.length);});
 }

 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const submitter=(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;const status=submitter?.value==='published'?'published':'draft';setPending(true);setError('');setNotice('');
  try{
   const r=await fetch('/api/admin/articles',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:initial?.id||null,updated_at:initial?.updated_at||null,title,slug,excerpt,body,category,scripture,author,schedule:status==='published'?schedule:'',status})});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to save article.');
   const scheduled=data.status==='published'&&new Date(data.published_at)>new Date();
   setNotice(data.status==='draft'?'Draft saved.':scheduled?'Publication scheduled in West Africa Time.':'Article published.');
   router.push('/admin?tab=articles&edit='+data.id);router.refresh();
  }catch(e){setError(e instanceof Error?e.message:'Unable to save the article.');}finally{setPending(false);}
 }
 return <section className="mc-panel article-editor"><div className="mc-panel-heading"><div><h2>{initial?'Edit article':'Write a new devotional'}</h2><p>The Inspired Word · Inspired Verses Daily</p></div><button className="mc-button mc-secondary" type="button" onClick={()=>setPreview(!preview)}><Eye size={17}/>{preview?'Hide preview':'Preview article'}</button></div>
 <form className="article-form" onSubmit={save}>
 <details className="devotional-import"><summary><ClipboardPaste size={18}/> Paste a complete devotional</summary><p>Paste your existing devotional template, including the masthead, date, byline, scripture and closing attribution. We will extract the article fields and format the content.</p>
 <label htmlFor="devotional-paste">Full devotional<textarea id="devotional-paste" className="field" rows={8} maxLength={48000} value={pasted} onChange={e=>setPasted(e.target.value)} placeholder="Paste THE INSPIRED WORD template here…"/></label>
 <button className="mc-button" type="button" onClick={loadTemplate} disabled={!pasted.trim()}>Import devotional</button>
 {importError&&<p className="error" role="alert">{importError}</p>}{importNotice&&<p className="success" role="status">{importNotice}</p>}
 <small>Import replaces the current editor fields, not any saved or published article. Nothing is published until you select Publish article.</small></details>
 <label htmlFor="article-title">Article title<input id="article-title" className="field" required minLength={3} maxLength={180} value={title} onChange={e=>{setTitle(e.target.value);if(!slugEdited)setSlug(articleSlug(e.target.value));}} placeholder="Give your article a compelling title"/></label>
 <label htmlFor="article-slug">Article URL<small>Fixed after the first save to preserve shared links.</small><input id="article-slug" className="field" required readOnly={Boolean(initial)} minLength={3} maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>{setSlugEdited(true);setSlug(e.target.value);}} placeholder="your-article-title"/></label>
 <div className="article-form-row"><label htmlFor="article-author">Author / byline<input id="article-author" className="field" required minLength={2} maxLength={120} value={author} onChange={e=>setAuthor(e.target.value)}/></label><label htmlFor="article-category">Topic<select id="article-category" className="field" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
 <label htmlFor="article-scripture">Scripture reference (optional)<input id="article-scripture" className="field" maxLength={160} value={scripture} onChange={e=>setScripture(e.target.value)} placeholder="e.g. Proverbs 4:23"/></label>
 <label htmlFor="article-excerpt">Short summary <small>{excerpt.length}/360 characters. Appears on the homepage and archive.</small><textarea id="article-excerpt" className="field" required minLength={10} maxLength={360} rows={3} value={excerpt} onChange={e=>setExcerpt(e.target.value)}/></label>
 <div className="devotional-body-editor"><label htmlFor="article-body">Devotional body<small>Use the toolbar or paste Markdown. Separate paragraphs with an empty line. The masthead and copyright footer are added automatically.</small></label>
 <div className="devotional-toolbar" role="group" aria-label="Article formatting">
 <button type="button" onClick={()=>format('**','**')}><strong>B</strong> Bold</button><button type="button" onClick={()=>format('*','*')}><em>I</em> Italic</button><button type="button" onClick={()=>format('### ','',true)}>Heading</button><button type="button" onClick={()=>format('> ','',true)}>Scripture quote</button><button type="button" onClick={()=>format('- ','',true)}>Bullet list</button><button type="button" onClick={()=>format('1. ','',true)}>Numbered list</button>{!body.trim()&&<button type="button" onClick={()=>setBody(devotionalStarter)}>Use devotional template</button>}
 </div>
 <textarea id="article-body" ref={bodyRef} className="field article-body-field" required minLength={20} maxLength={40000} rows={19} value={body} onChange={e=>setBody(e.target.value)} placeholder="Write your inspired article here…"/></div>
 <div className="article-form-row"><label htmlFor="article-schedule">Publish at (WAT, optional)<input id="article-schedule" className="field" type="datetime-local" value={schedule} onChange={e=>setSchedule(e.target.value)}/><small>Leave blank to publish now. Existing live dates are preserved unless changed. Drafts do not retain the selected publication date.</small></label><div className="article-editor-count">{body.trim()?body.trim().split(/\s+/).length:0} words · {readingMinutes(body)} min read</div></div>
 {preview&&<article className="article-editor-preview" aria-label="Article preview"><DevotionalHeader entry={previewEntry}/><DevotionalBody body={body}/><DevotionalFooter entry={previewEntry}/></article>}
 <div className="article-form-actions"><button type="submit" value="draft" className="mc-button mc-secondary" disabled={pending}><FileText size={16}/>{initial?.status==='published'?'Move to draft':'Save draft'}</button><button type="submit" value="published" className="mc-button" disabled={pending}><Send size={16}/>{pending?'Saving…':schedule&&new Date(schedule+':00+01:00')>new Date()?'Schedule article':initial?.status==='published'?'Update publication':'Publish article'}</button>{initial&&<Link href="/admin?tab=articles" className="mc-link">New article</Link>}</div>
 {error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status" className="success">{notice}</p>}
 </form></section>
}
export function ArticleRegister({articles,page,total}:{articles:Article[];page:number;total:number}){
 return <section className="mc-panel"><div className="mc-panel-heading"><div><h2>Article library</h2><p>Drafts, scheduled and published articles.</p></div><Link className="mc-button mc-secondary" href="/admin?tab=articles">Write new article</Link></div>{articles.length?<div className="table-scroll"><table className="mc-table"><thead><tr><th>Title</th><th>State</th><th>Publication (WAT)</th><th>Action</th></tr></thead><tbody>{articles.map(a=>{const future=a.status==='published'&&a.published_at&&new Date(a.published_at)>new Date();return <tr key={a.id}><td><strong>{a.title}</strong><small>{a.author} · {a.category}</small></td><td><span className={'mc-state '+(a.status==='draft'?'mc-pending':future?'mc-new':'mc-verified')}>{a.status==='draft'?'Draft':future?'Scheduled':'Published'}</span></td><td>{a.published_at?articleDateTime(a.published_at):'Not published'}</td><td><Link className="text-link" href={'/admin?tab=articles&edit='+a.id+'&page='+page}>Edit</Link>{a.status==='published'&&!future&&<><span> · </span><Link className="text-link" href={'/inspiration/'+a.slug}>View</Link></>}</td></tr>})}</tbody></table></div>:<div className="mc-empty"><FileText size={30}/><p>No articles written yet. Start by creating your first article above.</p></div>}{total>20&&<div className="mc-pager"><span>{total} articles</span><div>{page>1&&<Link href={'/admin?tab=articles&page='+(page-1)}>Previous</Link>}{page*20<total&&<Link href={'/admin?tab=articles&page='+(page+1)}>Next</Link>}</div></div>}</section>
}
