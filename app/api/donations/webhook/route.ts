import {NextRequest,NextResponse} from 'next/server';
import {verifyWebhook,verifyDonation,validReference} from '@/lib/donations';
export const runtime='nodejs';
export async function POST(req:NextRequest){
  try{
    const raw=Buffer.from(await req.arrayBuffer());
    if(raw.length>262144)return new NextResponse(null,{status:413});
    if(!verifyWebhook(raw,req.headers))return new NextResponse(null,{status:401});
    const event=JSON.parse(raw.toString('utf8'));
    if(event.event!=='charge.success')return new NextResponse(null,{status:200});
    const ref=String(event.data?.reference||'');
    if(!validReference(ref))return new NextResponse(null,{status:200});
    const result=await verifyDonation(ref);
    if(result && !result.verified)return new NextResponse(null,{status:503});
    return new NextResponse(null,{status:200});
  }catch{return new NextResponse(null,{status:503});}
}
