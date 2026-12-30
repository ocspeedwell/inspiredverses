import {NextRequest,NextResponse} from 'next/server';
import {validReference,verifyDonation} from '@/lib/donations';
export const runtime='nodejs';
export async function GET(req:NextRequest){
  const ref=req.nextUrl.searchParams.get('reference')||'';
  if(!validReference(ref))return NextResponse.json({error:'Invalid reference'},{status:400});
  try{
    const result=await verifyDonation(ref);
    if(!result)return NextResponse.json({error:'Reference not found'},{status:404});
    return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({error:'Verification unavailable'},{status:503});}
}
