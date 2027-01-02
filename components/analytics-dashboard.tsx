import Link from 'next/link';
import {ChartNoAxesCombined,Globe2,BookOpen,HandHeart,Eye,Users,MousePointerClick,Mail} from 'lucide-react';
import {websiteAnalytics,MetricRow} from '@/lib/analytics';
const num=(n:number)=>n.toLocaleString('en-NG');
function country(code:string){if(code==='Unknown')return 'Unknown';try{return new Intl.DisplayNames(['en'],{type:'region'}).of(code)||code;}catch{return code;}}
function label(metric:string,name:string){
 if(metric==='country')return country(name);
 if(metric==='city'){const [code,city]=name.split(' | ');return city+', '+country(code);}
 if(metric==='page'||metric==='article')return name==='/'?'Homepage':name.split('/').filter(Boolean).map(x=>x.replaceAll('-',' ')).join(' / ');
 return name;
}
function Breakdown({title,detail,rows,metric}:{title:string;detail:string;rows:MetricRow[];metric:string}){
 const top=rows[0]?.value||1;
 return <section className="mc-panel iva-panel"><h2>{title}</h2><p className="mc-caption">{detail}</p>{rows.length?<div className="iva-breakdown">{rows.map(r=><div className="iva-row" key={r.dimension}><div><span>{(metric==='page'||metric==='article')?<Link href={r.dimension} target="_blank" rel="noopener noreferrer">{label(metric,r.dimension)}</Link>:label(metric,r.dimension)}</span><strong>{num(r.value)}</strong></div><div className="mc-progress"><i style={{width:(r.value/top*100)+'%'}}/></div></div>)}</div>:<p className="iva-empty">No qualifying data yet.</p>}</section>;
}
export async function AnalyticsDashboard({days}:{days:number}){
 let data:Awaited<ReturnType<typeof websiteAnalytics>>;
 try{data=await websiteAnalytics(days);}catch{return <section className="mc-panel"><h2>Website analytics</h2><p>Analytics data is temporarily unavailable. Existing ministry records remain unaffected.</p></section>;}
 const rows=(metric:string)=>data.metrics.filter(r=>r.metric===metric),total=(metric:string)=>rows(metric)[0]?.value||0;
 const views=total('views'),sessions=total('sessions'),give=total('give'),contact=total('contact'),partner=total('partner_intent'),actual=data.enquiries.reduce((s,r)=>s+r.value,0);
 const max=Math.max(1,...data.trend.map(r=>r.views));
 return <div className="iva-dashboard"><div className="mc-panel-heading"><div><h2>Audience & mission reach</h2><p className="mc-caption">Public website analytics · West Africa Time · Optional participation only</p></div><div className="mc-tabs iva-period">{[7,30,90].map(d=><Link className={days===d?'active':''} key={d} href={'/admin?tab=analytics&days='+d}>{d} days</Link>)}</div></div>
 <div className="mc-stat-grid">{[[Eye,'Page views',views,'Observed consenting page loads'],[Users,'Daily browser sessions',sessions,'Estimated; not unique people'],[Globe2,'Countries reached',data.countries,'Approximate location'],[BookOpen,'Devotional page views',total('article_views'),'All published article page views']].map(([Icon,title,value,detail])=>{const I=Icon as typeof Eye;return <article className="mc-stat" key={String(title)}><p><I size={17}/> {String(title)}</p><strong>{num(Number(value))}</strong><small>{String(detail)}</small></article>;})}</div>
 <section className="mc-panel iva-panel"><div className="mc-panel-heading"><div><h2>Traffic over time</h2><p className="mc-caption">Daily page views and estimated sessions</p></div><ChartNoAxesCombined size={24}/></div><div className="iva-chart" role="img" aria-label={'Daily page views, '+num(views)+' total'}>{data.trend.map(r=><div className="iva-bar-col" key={r.day} title={r.day+': '+r.views+' views, '+r.sessions+' sessions'}><div className="iva-bar" style={{height:(r.views/max*100)+'%',minHeight:r.views?'2px':'0'}}/></div>)}</div><div className="iva-axis"><span>{data.trend[0]?.day}</span><span>{data.trend.at(-1)?.day}</span></div>{!views&&<p className="iva-empty">We are waiting for consenting visitors. There are no historical analytics figures.</p>}</section>
 <div className="mc-stat-grid">{[[HandHeart,'Giving page views',give,'Interest only, not donations'],[MousePointerClick,'Contact page views',contact,'Visits to contact page'],[Users,'Support-intent visits',partner,'Preselected support enquiries'],[Mail,'Enquiries received',actual,'Actual saved form submissions']].map(([Icon,title,value,detail])=>{const I=Icon as typeof Eye;return <article className="mc-stat" key={String(title)}><p><I size={17}/> {String(title)}</p><strong>{num(Number(value))}</strong><small>{String(detail)}</small></article>;})}</div>
 <div className="mc-columns"><Breakdown title="Top pages" detail="Most viewed public pages" rows={rows('page')} metric="page"/><Breakdown title="Popular devotionals" detail="Individual article views" rows={rows('article')} metric="article"/></div>
 <div className="mc-columns"><Breakdown title="Countries" detail="Page views by approximate country" rows={rows('country')} metric="country"/><Breakdown title="Cities" detail="Approximate city, shown from 5 views for privacy" rows={rows('city')} metric="city"/></div>
 <div className="mc-columns"><Breakdown title="Acquisition channels" detail="First recorded source per daily browser session" rows={rows('source')} metric="source"/><Breakdown title="Devices" detail="Page views by broad device category" rows={rows('device')} metric="device"/></div>
 <section className="mc-panel"><h2>Ministry enquiries by interest</h2><p className="mc-caption">Actual saved enquiries, independent of optional traffic tracking.</p>{data.enquiries.length?data.enquiries.map(r=><div className="mc-count" key={r.interest}><span>{r.interest}</span><strong>{num(r.value)}</strong></div>):<p className="iva-empty">No enquiry records in this period.</p>}</section>
 <p className="mc-caption">Counts start from activation and exclude non-consenting visitors, administrative pages and common automated traffic. Browser sessions are daily estimates, not a count of distinct people. Giving and partnership interest do not indicate confirmed donations. Geographic details are approximate.</p></div>;
}
