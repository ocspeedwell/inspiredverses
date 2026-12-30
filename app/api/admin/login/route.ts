import {NextResponse} from 'next/server';
// The former shared-key login is permanently retired.
export async function POST(){return NextResponse.json({error:'Use named staff sign-in at /admin.'},{status:410});}
