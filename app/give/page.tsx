import {GiveForm} from '@/components/give-form';
import {projects} from '@/lib/content';
import {isTestCheckoutReady} from '@/lib/donations';
export const metadata={title:'Give Hope'};
export const dynamic='force-dynamic';
export default async function Give({searchParams}:{searchParams:Promise<{project?:string}>}){
 const {project}=await searchParams;
 const initialProject=projects.some(p=>p.slug===project)?project:'general';
 return <main><section className="page-hero"><div className="container"><h1>Your generosity can put compassion into action.</h1><p>Choose an initiative to support or contribute to the general mission. Every contribution deserves responsible stewardship.</p></div></section><section className="section"><div className="container"><GiveForm initialProject={initialProject} testEnabled={isTestCheckoutReady()}/></div></section></main>;
}
