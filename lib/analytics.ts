import 'server-only';
import {staffDb} from '@/lib/staff-db';
export type MetricRow={metric:string;dimension:string;value:number};
export type TrendRow={day:string;views:number;sessions:number};
export async function websiteAnalytics(days:number){
 const db=staffDb(),range="day >= (now() AT TIME ZONE 'Africa/Lagos')::date-($1::int-1) AND day <= (now() AT TIME ZONE 'Africa/Lagos')::date";
 const [metrics,trend,enquiries,countries]=await Promise.all([
  db.query(`WITH totals AS (SELECT metric,dimension,SUM(count)::bigint AS value FROM ivi_analytics_daily WHERE ${range} GROUP BY metric,dimension), ranked AS (SELECT *,row_number() OVER(PARTITION BY metric ORDER BY value DESC,dimension) AS rank FROM totals WHERE metric<>'city' OR value>=5) SELECT metric,dimension,value FROM ranked WHERE rank<=15 ORDER BY metric,value DESC,dimension`,[days]),
  db.query(`SELECT to_char(d.day,'YYYY-MM-DD') AS day,COALESCE(SUM(a.count) FILTER(WHERE a.metric='views'),0) AS views,COALESCE(SUM(a.count) FILTER(WHERE a.metric='sessions'),0) AS sessions FROM generate_series((now() AT TIME ZONE 'Africa/Lagos')::date-($1::int-1),(now() AT TIME ZONE 'Africa/Lagos')::date,'1 day'::interval) d(day) LEFT JOIN ivi_analytics_daily a ON a.day=d.day::date AND a.metric IN ('views','sessions') GROUP BY d.day ORDER BY d.day`,[days]),
  db.query("SELECT interest,count(*) AS value FROM ministry_enquiries WHERE (created_at AT TIME ZONE 'Africa/Lagos')::date >= (now() AT TIME ZONE 'Africa/Lagos')::date-($1::int-1) AND created_at<=now() GROUP BY interest ORDER BY value DESC,interest",[days]),
  db.query(`SELECT count(DISTINCT dimension) AS count FROM ivi_analytics_daily WHERE ${range} AND metric='country' AND dimension<>'Unknown'`,[days])
 ]);
 return {metrics:metrics.rows.map(r=>({metric:String(r.metric),dimension:String(r.dimension),value:Number(r.value)})),trend:trend.rows.map(r=>({day:String(r.day),views:Number(r.views),sessions:Number(r.sessions)})),enquiries:enquiries.rows.map(r=>({interest:String(r.interest),value:Number(r.value)})),countries:Number(countries.rows[0]?.count||0)};
}
