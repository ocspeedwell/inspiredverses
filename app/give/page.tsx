import {pageMetadata} from '@/lib/seo';
import Link from 'next/link';
import {GiveForm} from '@/components/give-form';
import {projects} from '@/lib/content';
import {isTestCheckoutReady} from '@/lib/donations';
export const metadata=pageMetadata("/give","Support Christian Outreach & Missionary Projects","Learn how to support Christian missionary outreach, humanitarian relief and proposed housing initiatives through Inspired Verses International. Enquire about giving or partnership.");
export const dynamic='force-dynamic';
export default async function Give({searchParams}:{searchParams:Promise<{project?:string}>}){
 const {project}=await searchParams;
 const initialProject=projects.some(p=>p.slug===project)?project:'general';
 return <main><section className="page-hero"><div className="container"><h1>Your generosity can put compassion into action.</h1><p>Choose an initiative to support or contribute to the general mission. Every contribution deserves responsible stewardship. Explore <Link href="/stewardship">our commitment to accountability</Link> or <Link href="/partner">explore Christian partnership and project sponsorship</Link>.</p></div></section><section className="section"><div className="container"><GiveForm initialProject={initialProject} testEnabled={isTestCheckoutReady()}/></div></section></main>;
}
