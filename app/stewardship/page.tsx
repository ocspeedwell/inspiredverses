import {pageMetadata} from '@/lib/seo';
import Link from 'next/link';
import {ShieldCheck,HandCoins,ClipboardList,BookOpen} from 'lucide-react';
export const metadata=pageMetadata("/stewardship","Donor Stewardship & Accountability","Learn how Inspired Verses International plans to record gifts, verify payments, distinguish giving from commerce and report documented outcomes responsibly.");
export default function Stewardship(){return <main><section className="page-hero"><div className="container"><h1>Every gift deserves faithful stewardship.</h1><p>Our commitment is clear: use entrusted resources responsibly, distinguish charitable giving from commerce, and report only verifiable outcomes.</p></div></section><section className="section"><div className="container"><div className="grid2">{[
 ['Separate accounts','Donations and retail purchases will be recorded separately, with restrictions on project-designated gifts respected.',HandCoins],
 ['Verified records','Payments will be matched against provider verification and transaction records before being treated as received.',ShieldCheck],
 ['Meaningful reporting','Programme outcomes and expenditure will be documented before publication. No invented beneficiary counts or fundraising totals.',ClipboardList],
 ['Accessible resources','The Gospel and foundational devotional material are free to access. Paid books and learning experiences are clearly identified.',BookOpen]
 ].map(([title,copy,Icon])=>{const Comp=Icon as typeof ShieldCheck;return <article className="product" key={String(title)}><Comp size={30} color="#277d78"/><h3 style={{marginTop:16}}>{String(title)}</h3><p>{String(copy)}</p></article>})}</div><div className="notice">Our financial reporting system is under development. Live online donations are not open, and published programme descriptions explain intended work rather than claimed results.</div><Link className="btn outline" href="/projects">Explore the initiatives</Link></div></section></main>}
