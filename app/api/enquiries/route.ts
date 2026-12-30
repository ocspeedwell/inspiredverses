import {NextRequest,NextResponse} from 'next/server';
import {db,limit} from '@/lib/db';
export const runtime='nodejs';
const interests=['Volunteer','Partner with a project','Missionary sponsorship','Monthly giving','Books and events','Share a testimony','General enquiry'];
export async function POST(req:NextRequest){
  if(!process.env.DATABASE_URL || (process.env.RATE_LIMIT_SALT?.length || 0)<32 || process.env.ENQUIRIES_ENABLED!=='true') return NextResponse.json({error:'Enquiries are not open yet. Please check back soon.'},{status:503});
  try{
    const data=await req.json(), name=String(data.name||'').trim(), email=String(data.email||'').trim().toLowerCase(),interest=String(data.interest||''), message=String(data.message||'').trim();
    if(data.website) return NextResponse.json({error:'Unable to accept enquiry'},{status:400});
    if(name.length<2||name.length>120||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||!interests.includes(interest)||!message||message.length>3000||data.consent!==true) return NextResponse.json({error:'Please check the form and consent.'},{status:400});
    const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
    if((ip && !await limit('enquiry-ip',ip,20)) || !await limit('enquiry-email',email,5)) return NextResponse.json({error:'Too many submissions. Please try later.'},{status:429});
    const sql=db();
    await sql`INSERT INTO ministry_enquiries(name,email,interest,message) VALUES(${name},${email},${interest},${message})`;
    return NextResponse.json({ok:true},{status:201});
  }catch{return NextResponse.json({error:'Your enquiry could not be saved. Please try later.'},{status:503});}
}
