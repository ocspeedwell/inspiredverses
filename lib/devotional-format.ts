// The journal supports a deliberately small, safe Markdown subset.
// Markdown is stored as text. Rendering never interprets raw HTML.
export type ContentBlock =
 | {kind:'paragraph'|'quote'|'heading',text:string,level?:number}
 | {kind:'list',ordered:boolean,items:string[]}
 | {kind:'rule'};
const heading=/^\s{0,3}(#{1,6})\s+(.+)$/;
const bullet=/^\s{0,3}([-+*•]|\d+\.)\s+(.+)$/;
const rule=/^\s*(?:-{3,}|_{3,}|\*{3,})\s*$/;
const quote=/^\s{0,3}>\s?/;
const quoteStart=/^\*?["“‘].+/;
const normalize=(s:string)=>s.replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ');
function clean(s:string){return s.trim().replace(/^\*{1,3}|\*{1,3}$/g,'').trim();}
function removeHardBreak(s:string){return s.replace(/\\\s*$/,'').trimEnd();}
export function articleBlocks(body:string):ContentBlock[]{
 const lines=normalize(body).split('\n'),out:ContentBlock[]=[];
 let i=0;
 while(i<lines.length){
  const line=lines[i].trim();
  if(!line){i++;continue;}
  if(rule.test(line)){out.push({kind:'rule'});i++;continue;}
  const h=line.match(heading);
  if(h){out.push({kind:'heading',text:h[2].replace(/\s+#+$/,'').trim(),level:h[1].length});i++;continue;}
  if(quote.test(line)){
   const group:string[]=[];while(i<lines.length&&quote.test(lines[i]))group.push(removeHardBreak(lines[i++].replace(quote,'')));
   out.push({kind:'quote',text:group.join('\n')});continue;
  }
  if(bullet.test(line)){
   const ordered=/^\d/.test(line),items:string[]=[];
   while(i<lines.length){const match=lines[i].match(bullet);if(!match||(/^\d/.test(match[1]))!==ordered)break;items.push(match[2]);i++;}
   out.push({kind:'list',ordered,items});continue;
  }
  const group:string[]=[removeHardBreak(line)];i++;
  while(i<lines.length&&lines[i].trim()&&!heading.test(lines[i])&&!bullet.test(lines[i])&&!quote.test(lines[i])&&!rule.test(lines[i]))group.push(removeHardBreak(lines[i++].trim()));
  if(quoteStart.test(group[0]))out.push({kind:'quote',text:group.join('\n')});
  else out.push({kind:'paragraph',text:group.join('\n')});
 }
 return out;
}
export function plainText(s:string){return s.replace(/^\s*#{1,6}\s+/gm,'').replace(/^\s*>\s?/gm,'').replace(/\*{1,3}/g,'').replace(/\\\s*\n/g,' ').replace(/\s+/g,' ').trim();}
const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
function templateDate(line:string){
 const match=clean(line).match(/(?:[a-z]+,\s*)?(\d{1,2})\s+([a-z]+)\s+(\d{4})\s*\|\s*Daily Devotional/i);
 if(!match)return '';
 const month=months.indexOf(match[2].toLowerCase()),day=Number(match[1]),year=Number(match[3]);
 if(month<0||year<2000||year>2100||day<1||day>31)return '';
 const d=new Date(Date.UTC(year,month,day));if(d.getUTCMonth()!==month||d.getUTCDate()!==day)return '';
 return d.toISOString().slice(0,10)+'T00:00';
}
const stripHeading=(s:string)=>clean(s.replace(/^#{1,6}\s+/,''));
function brandLine(s:string){return /^(THE INSPIRED WORD|Inspired Verses Daily|Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life\.?)$/i.test(stripHeading(s));}
export function importDevotional(input:string){
 const lines=normalize(input).split('\n');
 let title='',author='',scripture='',schedule='',bodyStart=-1;
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim(),stripped=stripHeading(line);
  if(!line||brandLine(line))continue;
  const date=templateDate(line);if(date&&!title){schedule=date;continue;}
  if(!title){title=stripped;continue;}
  const by=stripped.match(/^By\s+(.+)$/i);
  if(by&&!author){author=by[1].trim();continue;}
  const ref=stripped.match(/^Today['’]s Scripture\s*:\s*(.+)$/i);
  if(ref&&!scripture){scripture=ref[1].trim();continue;}
  bodyStart=i;break;
 }
 if(!title||bodyStart<0)throw Error('Include a title and article body in the pasted devotional.');
 let end=lines.length;
 for(let i=bodyStart;i<lines.length;i++){
  if(/^THE INSPIRED WORD\s*\|\s*Inspired Verses Daily$/i.test(stripHeading(lines[i]))){
   end=i;while(end>bodyStart&&!lines[end-1].trim())end--;if(end>bodyStart&&rule.test(lines[end-1]))end--;break;
  }
 }
 const body=lines.slice(bodyStart,end).map(line=>{
  const trimmed=line.trim();
  // Copying from a rendered article can omit Markdown heading markers.
  if(/^(TODAY['’]S (REFLECTION|PRAYER|DECLARATION)|WORD TO CARRY TODAY)$/.test(trimmed))return '### '+trimmed;
  return line;
 }).join('\n').trim();
 const blocks=articleBlocks(body);
 const first=blocks.find(b=>b.kind==='paragraph'&&!/^\*["“‘]/.test(b.text));
 const raw=plainText(first&&'text'in first?first.text:body);
 const excerpt=raw.length<=340?raw:raw.slice(0,337).replace(/\s+\S*$/,'')+'…';
 if(title.length<3||title.length>180||body.length<20||body.length>40000||excerpt.length<10||author.length>120||scripture.length>160)throw Error('Check the title, byline, scripture and body length before importing.');
 return {title,author,scripture,body,excerpt,schedule};
}
export const devotionalStarter=`*“Insert your opening scripture quotation here.”*\\
**Scripture reference (translation)**

Write your devotional here.

### TODAY'S REFLECTION

- First reflection question
- Second reflection question

### TODAY'S PRAYER

Father, 

### TODAY'S DECLARATION

**Write your declaration.**

### WORD TO CARRY TODAY

*Write your closing word.*`;
