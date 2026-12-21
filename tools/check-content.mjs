import fs from 'node:fs'; import vm from 'node:vm';
const ctx={window:{}}; vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),ctx);
const html=fs.readFileSync(process.argv[3],'utf8');
const plain=(h)=>String(h).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attrs=[...html.matchAll(/(?:alt|aria-label)="([^"]*)"/g)].map(m=>m[1]).join(' | ');
const page=plain(html.replace(/<script[\s\S]*?<\/script>/g,''))+' | '+plain(attrs.replace(/&quot;/g,'"').replace(/&lt;/g,'<'));
const skip=new Set(['id','layout','type','src','href','frame','size','phase','state','chapter','reveal','homeHref','poster','role','dot','to','status_','blank','cur']);
let miss=[],n=0;
const walk=(o,k)=>{ if(typeof o==='string'){ if(skip.has(k)||/^media\/|^https?:|\.html$|\.pdf$|^#/.test(o)||/^\d{4}-\d\d-\d\d$/.test(o)||['pre','post','test','o','*','','!','r','l','done','now','future'].includes(o)) return;
  const t=plain(o); if(!t) return; n++; if(!page.includes(t)) miss.push(k+': '+t.slice(0,90)); }
  else if(Array.isArray(o)) o.forEach(x=>walk(x,k)); else if(o&&typeof o==='object') for(const [kk,v] of Object.entries(o)) { if(kk==='days') continue; walk(v,kk);} };
walk(ctx.window.CASE_STUDY,'');
console.log('strings checked',n,'missing',miss.length); console.log(miss.join('\n'));
