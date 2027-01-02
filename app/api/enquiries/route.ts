import {NextRequest,NextResponse} from 'next/server';
import {db,limit} from '@/lib/db';
import {notifyEnquiry} from '@/lib/enquiry-mail';
import {SITE_URL} from '@/lib/seo';
export const runtime='nodejs';
const interests=['Volunteer','Partner with a project','Missionary sponsorship','Monthly giving','Books and events','Share a testimony','General enquiry'];
export async function POST(req:NextRequest){
  if(process.env.VERCEL_ENV!=='production'||!process.env.DATABASE_URL || (process.env.RATE_LIMIT_SALT?.length || 0)<32 || process.env.ENQUIRIES_ENABLED!=='true') return NextResponse.json({error:'Enquiries are not open yet. Please check back soon.'},{status:503});
  if(req.headers.get('origin')!==SITE_URL||req.headers.get('sec-fetch-site')==='cross-site')return NextResponse.json({error:'Invalid request origin.'},{status:403});
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length')||0)>20000)return NextResponse.json({error:'Invalid request.'},{status:400});
  try{
    const raw=await req.text();if(raw.length>10000)return NextResponse.json({error:'Request too large.'},{status:413});
    const data=JSON.parse(raw);
    if(!data||typeof data.name!=='string'||typeof data.email!=='string'||typeof data.interest!=='string'||typeof data.message!=='string')return NextResponse.json({error:'Please check the form.'},{status:400});
    const name=data.name.trim(),email=data.email.trim().toLowerCase(),interest=data.interest,message=data.message.trim();
    if(data.website) return NextResponse.json({error:'Unable to accept enquiry'},{status:400});
    if(name.length<2||name.length>120||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!interests.includes(interest)||!message||message.length>3000||data.consent!==true) return NextResponse.json({error:'Please check the form and consent.'},{status:400});
    const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
    if((ip && !await limit('enquiry-ip',ip,20)) || !await limit('enquiry-email',email,5)) return NextResponse.json({error:'Too many submissions. Please try later.'},{status:429});
    const sql=db();
    const inserted=await sql`INSERT INTO ministry_enquiries(name,email,interest,message) VALUES(${name},${email},${interest},${message}) RETURNING id`;
    await notifyEnquiry(String(inserted[0].id),email).catch(()=>{});
    // Only purge expired enquiry rate-limit buckets, never donation or staff records.
    await sql`DELETE FROM request_limits WHERE scope IN ('enquiry-ip','enquiry-email','enquiry-mail-daily') AND window_start < now()-interval '7 days'`.catch(()=>{});
    return NextResponse.json({ok:true},{status:201});
  }catch{return NextResponse.json({error:'Your enquiry could not be saved. Please try later.'},{status:503});}
}
