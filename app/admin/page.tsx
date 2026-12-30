import {adminConfigured,isAdmin} from '@/lib/admin';
import {db} from '@/lib/db';
import {AdminLogin} from '@/components/admin-login';
export const dynamic='force-dynamic';
export const metadata={title:'Administration',robots:{index:false,follow:false}};
const ngn=(minor:unknown)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(Number(minor||0)/100);
export default async function Admin(){
 if(!adminConfigured())return <main className="section"><div className="container"><div className="form-card"><h2>Administration</h2><p>Administration is not configured. Please contact your system administrator.</p></div></div></main>;
 if(!await isAdmin())return <main className="section"><div className="container"><AdminLogin/></div></main>;
 try{
  const sql=db();
  const [summary,leads,register]=await Promise.all([
   sql`SELECT count(*) FILTER(WHERE status='verified') AS verified,count(*) FILTER(WHERE status='pending') AS pending,coalesce(sum(amount_minor) FILTER(WHERE status='verified'),0) AS total,coalesce(sum(provider_fee_minor) FILTER(WHERE status='verified'),0) AS fees FROM giving_intents WHERE mode='test'`,
   sql`SELECT id,name,email,interest,message,state,created_at FROM ministry_enquiries ORDER BY created_at DESC LIMIT 50`,
   sql`SELECT reference,project,amount_minor,status,created_at FROM giving_intents WHERE mode='test' ORDER BY created_at DESC LIMIT 50`
  ]);
  const stats=summary[0];
  return <main><section className="page-hero"><div className="container"><div className="actions"><form action="/api/admin/logout" method="post"><button className="btn cream">Sign out</button></form></div><h1>Ministry administration</h1><p>Read-only register, test payment activity and supporter enquiries.</p></div></section><section className="section"><div className="container"><div className="notice">Test mode only. Values below are not money received by Inspired Verses International.</div><div className="grid3">{[['Verified test value',ngn(stats.total)],['Verified test transactions',String(stats.verified)],['Unverified attempts',String(stats.pending)]].map(([label,value])=><article className="product" key={label}><p>{label}</p><strong className="price">{value}</strong></article>)}</div><h2 style={{marginTop:48}}>Donation register</h2><div className="table-scroll"><table><thead><tr><th>Reference</th><th>Cause</th><th>Amount</th><th>Status</th></tr></thead><tbody>{register.map(r=><tr key={String(r.reference)}><td>{String(r.reference)}</td><td>{String(r.project)}</td><td>{ngn(r.amount_minor)}</td><td>{String(r.status)}</td></tr>)}</tbody></table>{!register.length&&<p className="notice">No test transactions recorded.</p>}</div><h2 style={{marginTop:48}}>Latest enquiries</h2>{!leads.length?<p className="notice">No enquiries recorded.</p>:<div className="grid2">{leads.map(l=><article className="product" key={String(l.id)}><span className="tag">{String(l.interest)}</span><h3>{String(l.name)}</h3><p style={{overflowWrap:'anywhere'}}>{String(l.email)}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{String(l.message)}</p><p className="fineprint">{String(l.state)} · {new Date(String(l.created_at)).toLocaleDateString('en-GB')}</p></article>)}</div>}</div></section></main>;
 }catch{return <main className="section"><div className="container"><div className="form-card"><h2>Administration</h2><p>The database is unavailable or migrations have not been applied. No records are displayed.</p><form action="/api/admin/logout" method="post"><button className="btn outline">Sign out</button></form></div></div></main>;}
}
