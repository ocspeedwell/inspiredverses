import {NextRequest,NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {projects} from '@/lib/content';
import {db,limit} from '@/lib/db';
import {isTestCheckoutReady,createCheckout} from '@/lib/donations';
export const runtime='nodejs';
const allowed=new Set(['general',...projects.map(p=>p.slug)]);
export async function POST(req:NextRequest){
  if(!isTestCheckoutReady()) return NextResponse.json({error:'Online giving is not yet available.'},{status:503});
  try{
    const data=await req.json();
    const amount=Number(data.amount), email=String(data.email||'').trim().toLowerCase(),name=String(data.name||'').trim(),project=String(data.project||'');
    if(!Number.isSafeInteger(amount)||amount<1000||amount>10000000||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||name.length<2||name.length>160||!allowed.has(project)||data.currency!=='NGN'||data.frequency!=='once'||data.consent!==true)
      return NextResponse.json({error:'Please check the amount, name, email and consent.'},{status:400});
    const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
    if((ip && !await limit('giving-ip',ip,30)) || !await limit('giving',email,10)) return NextResponse.json({error:'Too many attempts. Please try later.'},{status:429});
    const reference='ivi-'+randomUUID().replaceAll('-',''), sql=db();
    await sql`INSERT INTO giving_intents(reference,donor_name,donor_email,anonymous,project,amount_minor,currency,mode)
      VALUES(${reference},${name},${email},${data.anonymous===true},${project},${amount*100},'NGN','test')`;
    const authorization_url=await createCheckout(reference,email,amount*100,project);
    return NextResponse.json({authorization_url});
  }catch{return NextResponse.json({error:'Unable to start checkout. Please try again later.'},{status:503});}
}
