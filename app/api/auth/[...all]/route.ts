import {NextRequest,NextResponse} from 'next/server';
import {adminConfigured,adminOrigin,staffAuth} from '@/lib/auth';
import {staffLimit} from '@/lib/staff-db';
export const runtime='nodejs';
const allowedGet=new Set(['get-session']);
const allowedPost=new Set(['sign-in/email','sign-out','two-factor/enable','two-factor/verify-totp','two-factor/verify-backup-code']);
async function handle(req:NextRequest){
 if(!adminConfigured())return NextResponse.json({error:'Staff access not configured'},{status:503});
 const path=req.nextUrl.pathname.slice('/api/auth/'.length);
 if(!(req.method==='GET'?allowedGet:allowedPost).has(path))return new NextResponse(null,{status:404});
 // Deliberately block public registration, factor disabling, trusted devices and administrative Better Auth endpoints.
 if(req.method==='POST'){
  if(req.headers.get('origin')!==adminOrigin())return new NextResponse(null,{status:403});
  try{
   const input=await req.clone().json();
   if(input?.trustDevice||input?.method==='otp')return new NextResponse(null,{status:400});
   const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown';
   if(path==='sign-in/email'){
    if(typeof input?.email!=='string'||input.email.length>254||typeof input?.password!=='string'||input.password.length>128)return new NextResponse(null,{status:400});
    const allowed=await Promise.all([staffLimit('staff-signin-ip',ip,20,15),staffLimit('staff-signin-email',input.email,8,15)]);
    if(allowed.includes(false))return NextResponse.json({error:'Too many attempts'},{status:429});
   }
   if(path.startsWith('two-factor/')&&!await staffLimit('staff-mfa-ip',ip,30,15))return new NextResponse(null,{status:429});
  }catch{return new NextResponse(null,{status:400});}
 }
 try{
  const response=await staffAuth().handler(req);
  response.headers.set('Cache-Control','no-store');
  return response;
 }catch{return NextResponse.json({error:'Staff access unavailable'},{status:503});}
}
export const GET=handle;export const POST=handle;
