import 'server-only';
import {db,limit} from '@/lib/db';

type MailStatus='accepted'|'failed'|'rate_limited'|'not_configured';
const sender='Inspired Verses International <notifications@notify.inspiredverses.com>';
const replyTo='hello@inspiredverses.com';
export function enquiryMailReady(){return process.env.VERCEL_ENV==='production'&&process.env.ENQUIRY_EMAILS_ENABLED==='true'&&!!process.env.RESEND_API_KEY;}
async function send(to:string,subject:string,text:string,idempotency:string):Promise<MailStatus>{
 try{
  const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':idempotency},body:JSON.stringify({from:sender,to:[to],reply_to:replyTo,subject,text}),signal:AbortSignal.timeout(6500),cache:'no-store'});
  return result.ok?'accepted':'failed';
 }catch{return 'failed';}
}
export async function notifyEnquiry(id:string,email:string){
 if(!enquiryMailReady())return;
 const sql=db();
 try{
  if(!await limit('enquiry-mail-daily','all',45,1440)){
   await sql`UPDATE ministry_enquiries SET staff_mail_status='rate_limited',visitor_mail_status='rate_limited' WHERE id=${id}`;
   return;
  }
  await sql`UPDATE ministry_enquiries SET staff_mail_status='pending',visitor_mail_status='pending',mail_attempted_at=now() WHERE id=${id}`;
  const [staff,visitor]=await Promise.all([
   send(replyTo,'New ministry enquiry received','A new enquiry was saved in Inspired Verses International Mission Control Centre. Sign in to review it securely:\nhttps://inspiredverses.com/admin?tab=enquiries\n\nThis notice contains no visitor contact details or message content.','ivi-enquiry-staff-'+id),
   send(email,'We received your Inspired Verses enquiry','Thank you for reaching out to Inspired Verses International. Your enquiry was received and is available for our ministry team to review. This is an acknowledgement, not a financial pledge, receipt or subscription.\n\nFor questions, reply to this email or contact hello@inspiredverses.com.\n\nInspired Verses International\nhttps://inspiredverses.com','ivi-enquiry-visitor-'+id)
  ]);
  await sql`UPDATE ministry_enquiries SET staff_mail_status=${staff},visitor_mail_status=${visitor} WHERE id=${id}`;
 }catch{/* Enquiry is already committed; never make a visitor resubmit because a notification failed. */}
}
