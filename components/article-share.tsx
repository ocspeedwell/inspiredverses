'use client';
import {useState} from 'react';
import {Share2,Link2,MessageCircle} from 'lucide-react';
export function ArticleShare({title}:{title:string}){
 const [copied,setCopied]=useState(false),[error,setError]=useState(false);
 return <div className="journal-share"><span><Share2 size={17}/> Share this reflection</span><button type="button" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(title+'\n'+window.location.href),'_blank','noopener,noreferrer')}><MessageCircle size={16}/> WhatsApp</button><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(window.location.href);setCopied(true);setError(false);}catch{setError(true);}}}><Link2 size={16}/>{copied?'Copied':'Copy link'}</button>{error&&<small role="status">Copy the address from your browser.</small>}</div>
}
