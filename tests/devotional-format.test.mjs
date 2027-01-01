import assert from 'node:assert/strict';
import {test} from 'node:test';
import {articleBlocks,importDevotional,devotionalStarter} from '../lib/devotional-format.ts';

const template = [
 '# THE INSPIRED WORD',
 '## Inspired Verses Daily',
 '*Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life.*',
 '',
 '**Friday, 1 January 2027 | Daily Devotional**',
 '',
 '# WHEN THE PHILISTINES HEAR OF YOUR ANOINTING',
 '',
 '**By Speedwell Emeka Onyewuotu**',
 '',
 "**Today's Scripture: 2 Samuel 5:17-25**",
 '',
 '*“But when the Philistines heard that they had anointed David king over Israel…”*'+String.fromCharCode(92),
 '**2 Samuel 5:17 (KJV)**',
 '',
 'As I meditated on this passage of Scripture, something profound struck me.',
 '',
 '**The anointing that announces my elevation may also attract opposition.**',
 '',
 "### DAVID'S SECRET WAS NOT HIS ANOINTING ALONE",
 '',
 'He went back to God.',
 '',
 "### TODAY'S REFLECTION",
 '',
 '- Have I become confident in my own experience?',
 '- Am I seeking divine direction?',
 '',
 "### TODAY'S PRAYER",
 '',
 'Father, grant me wisdom.',
 '',
 "### TODAY'S DECLARATION",
 '',
 '**I will not fear.**',
 '',
 '### WORD TO CARRY TODAY',
 '',
 '*“Never forget the God of the blessings.”*',
 '',
 '---',
 '',
 '**THE INSPIRED WORD | Inspired Verses Daily**',
 '',
 '*Faith-filled reflections, fresh perspectives and timeless wisdom for everyday life.*',
 '',
 '© 2027 Speedwell Emeka Onyewuotu.'
].join('\n');

test('imports full branded devotional without duplicate masthead or footer',()=>{
 const d=importDevotional(template);
 assert.equal(d.title,'WHEN THE PHILISTINES HEAR OF YOUR ANOINTING');
 assert.equal(d.author,'Speedwell Emeka Onyewuotu');
 assert.equal(d.scripture,'2 Samuel 5:17-25');
 assert.equal(d.schedule,'2027-01-01T00:00');
 assert.equal(d.excerpt,'As I meditated on this passage of Scripture, something profound struck me.');
 assert.ok(!d.body.includes('THE INSPIRED WORD'));
 assert.ok(!d.body.includes('© 2027'));
 assert.match(d.body, /\*\*I will not fear\.\*\*/);
 const blocks=articleBlocks(d.body);
 assert.equal(blocks[0].kind,'quote');
 assert.ok(blocks[0].text.endsWith('**2 Samuel 5:17 (KJV)**'));
 assert.ok(blocks[0].text.includes('\n'));
 assert.equal(blocks.filter(b=>b.kind==='heading').length,5);
 assert.equal(blocks.find(b=>b.kind==='list').items.length,2);
 assert.equal(blocks.at(-1).kind,'quote');
});
test('supports existing plain paragraphs and safe text source',()=>{
 assert.deepEqual(articleBlocks('First paragraph.\n\nSecond paragraph.'),[
  {kind:'paragraph',text:'First paragraph.'},{kind:'paragraph',text:'Second paragraph.'}
 ]);
 assert.deepEqual(articleBlocks('1. One\n2. Two\n\n> Quote\n> **Reference**\n\n---').map(x=>x.kind),['list','quote','rule']);
 assert.equal(articleBlocks('<script>alert(1)</script>')[0].text,'<script>alert(1)</script>');
});
test('rejects an incomplete import and provides editable starter',()=>{
 assert.throws(()=>importDevotional('# THE INSPIRED WORD'));
 assert.equal(articleBlocks(devotionalStarter).filter(x=>x.kind==='heading').length,4);
});
