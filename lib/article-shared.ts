export const categories=['Faith & devotion','Christian living','Hope & encouragement','Relationships & family','Purpose & leadership','Scripture reflections'] as const;
export type Article={id:string;slug:string;title:string;excerpt:string;body:string;category:string;scripture:string;author:string;published_at:string|null;status:'draft'|'published';updated_at:string|null;collection?:boolean};
export type ArticleSummary=Omit<Article,'body'|'updated_at'> & {minutes:number};
export function articleSlug(text:string){return text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'');}
export function readingMinutes(body:string){return Math.max(1,Math.ceil(body.trim().split(/\s+/).length/220));}
export const articleDate=(value:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos'}).format(new Date(value));
export const articleDateTime=(value:string)=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Lagos'}).format(new Date(value));
export function toWatInput(value:string|null){return value?new Date(new Date(value).getTime()+3600000).toISOString().slice(0,16):'';}
export const collection:Article[]=[
 {id:'reflection-faith',slug:'faith-that-can-be-seen',category:'Scripture reflections',scripture:'Matthew 5:16',title:'Faith that can be seen',excerpt:'An inspired life is recognised not only by its words but by the good it does in the world.',body:'An inspired life is recognised not only by its words but by the good it does in the world.',author:'Inspired Verses International',published_at:null,status:'published',updated_at:null,collection:true},
 {id:'reflection-mind',slug:'a-renewed-mind',category:'Scripture reflections',scripture:'Romans 12:2',title:'A renewed mind',excerpt:'Transformation begins when our thoughts are shaped by truth, wisdom and purpose.',body:'Transformation begins when our thoughts are shaped by truth, wisdom and purpose.',author:'Inspired Verses International',published_at:null,status:'published',updated_at:null,collection:true},
 {id:'reflection-kindness',slug:'do-not-grow-weary',category:'Scripture reflections',scripture:'Galatians 6:9',title:'Do not grow weary',excerpt:'Small acts of kindness, faithfully continued, can leave an extraordinary legacy.',body:'Small acts of kindness, faithfully continued, can leave an extraordinary legacy.',author:'Inspired Verses International',published_at:null,status:'published',updated_at:null,collection:true},
];
export function summarize(article:Article):ArticleSummary{const {body,updated_at,...rest}=article;return {...rest,minutes:readingMinutes(body)};}
