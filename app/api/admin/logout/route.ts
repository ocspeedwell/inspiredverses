import {NextRequest,NextResponse} from 'next/server';
import {cookieName} from '@/lib/admin';
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Invalid origin'},{status:403});
 const r=NextResponse.redirect(new URL('/admin',req.url),303);
 r.cookies.set(cookieName,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return r;
}
