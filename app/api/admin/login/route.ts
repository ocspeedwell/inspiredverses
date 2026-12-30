import {NextRequest,NextResponse} from 'next/server';
import {adminConfigured,adminSession,checkAdminKey,cookieName} from '@/lib/admin';
import {limit} from '@/lib/db';
export async function POST(req:NextRequest){
 if(!adminConfigured())return NextResponse.json({error:'Admin access is not configured.'},{status:503});
 if(req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Invalid origin'},{status:403});
 try{
  // Global fallback throttles login attempts even when a trusted IP header is not available.
  const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  if(!await limit('admin-login',ip,10,15))return NextResponse.json({error:'Too many attempts. Try later.'},{status:429});
  const {key}=await req.json();
  if(typeof key!=='string'||key.length>512||!checkAdminKey(key))return NextResponse.json({error:'Invalid access key.'},{status:401});
  const r=NextResponse.json({ok:true});
  r.cookies.set(cookieName,adminSession(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:14400});
  return r;
 }catch{return NextResponse.json({error:'Sign-in unavailable.'},{status:503});}
}
