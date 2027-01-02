import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ArrowRight,ShieldCheck} from 'lucide-react';
import {projects} from '@/lib/content';
import {sponsorshipFor,sponsorshipContact} from '@/lib/sponsorship';
import {pageMetadata,jsonLd,breadcrumb} from '@/lib/seo';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,p=projects.find(p=>p.slug===slug),s=sponsorshipFor(slug);
 return p&&s?pageMetadata('/projects/'+p.slug,s.title,s.description):{title:'Project not found',robots:{index:false,follow:false}};
}
export async function generateStaticParams(){return projects.map(p=>({slug:p.slug}));}
export default async function Project({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,p=projects.find(p=>p.slug===slug),s=sponsorshipFor(slug);
 if(!p||!s)notFound();
 return <main>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org',...breadcrumb([{name:'Home',path:'/'},{name:'Our Projects',path:'/projects'},{name:p.name,path:'/projects/'+p.slug}])})}}/>
 <section className="page-hero partner-hero"><div className="container"><span className="eyebrow">{p.name} · {p.kind}</span><h1>{s.title}</h1><p>{p.summary}</p><div className="actions"><Link className="btn gold" href={sponsorshipContact(p.slug,s.interest)}>Express sponsorship interest <ArrowRight size={17}/></Link><Link className="btn cream" href="#support-options">Explore ways to help</Link></div></div></section>
 <section className="section white"><div className="container grid2" style={{alignItems:'center'}}><figure className="partner-figure"><img className="photo" src={p.image} alt={p.name+' illustrative photograph'}/><figcaption>Illustrative photograph, not a record of this initiative's activities.</figcaption></figure><div><h2>{s.heading}</h2><p>{p.description}</p><p>{s.intro}</p><div className="notice">This initiative describes intended work. Sponsorship arrangements are subject to confirmation.</div></div></div></section>
 <section className="section" id="support-options"><div className="container"><div className="small-title"><h2>Ways your support could help</h2><p>Choose the form of involvement that aligns with your interests, resources and values.</p></div><div className="grid3">{s.options.map(([title,copy])=><article className="product" key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="actions center partner-actions"><Link className="btn" href={sponsorshipContact(p.slug,s.interest)}>Discuss a partnership <ArrowRight size={17}/></Link><Link className="btn outline" href={'/give?project='+p.slug}>Giving information</Link></div></div></section>
 <section className="section white"><div className="container partner-trust-light"><div><ShieldCheck color="#277d78" size={32}/><h2>Responsible stewardship</h2><p>{s.safeguards}</p><Link className="text-link" href="/stewardship">Read our accountability commitments <ArrowRight size={15}/></Link></div><div className="partner-faq"><h2>Common questions</h2>{s.questions.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}<p className="fineprint">Live online donations are not currently open. Check the contact page for enquiry availability.</p></div></div></section>
 <section className="band"><div className="container"><h2>Explore other ways to serve.</h2><p>Learn how individuals, churches and organisations can partner with our developing initiatives.</p><Link className="btn gold" href="/partner">Christian partnerships and sponsorship <ArrowRight size={16}/></Link></div></section>
 </main>
}
