import {pageMetadata} from '@/lib/seo';
import {ContactForm} from '@/components/contact-form';
import {projects,shop} from '@/lib/content';
export const metadata=pageMetadata("/contact","Contact, Volunteer & Partner With Our Mission","Connect with Inspired Verses International to discuss volunteering, Christian outreach partnerships, project sponsorship or faith-based publications.");
export const dynamic='force-dynamic';
export default async function Contact({searchParams}:{searchParams:Promise<{interest?:string,project?:string,amount?:string}>}){
 const {interest,project,amount}=await searchParams;
 const cause=projects.find(p=>p.slug===project)?.name || (project==='general'?'General mission':'');
 const resource=shop.find(s=>s.slug===interest);
 const n=Number(amount);
 const message=resource?'I would like to enquire about '+resource.name+'.':cause?'I would like to support '+cause+(Number.isSafeInteger(n)&&n>=1000&&n<=10000000?' with a proposed gift of ₦'+n.toLocaleString('en-NG'):'')+'.':'';
 return <main><section className="page-hero"><div className="container"><h1>Partner, volunteer or connect with our mission.</h1><p>Tell us how you would like to volunteer, partner, support a project or ask about our publications. A message is an expression of interest, not a financial commitment.</p></div></section><section className="section"><div className="container"><ContactForm initialInterest={resource?'Books and events':interest} initialMessage={message} enabled={!!process.env.DATABASE_URL&&(process.env.RATE_LIMIT_SALT?.length||0)>=32&&process.env.ENQUIRIES_ENABLED==='true'}/></div></section></main>;
}
