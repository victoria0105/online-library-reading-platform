/* ReadShelf's installed editions and on-demand Project Gutenberg catalog. */
(function () {
  'use strict';
  const installed = Array.isArray(window.ReadShelfEbookManifest) ? window.ReadShelfEbookManifest : [];
  function normalize(value) { return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim(); }
  const books = installed.filter(e=>e && /^[a-z0-9-]+$/.test(e.id) && /^assets\/ebooks\/[a-z0-9-]+\.epub$/.test(e.epubPath)).map(e=>({...e,source:'public-domain',availableOnReadShelf:true,sample:[],tags:['Full book','Project Gutenberg',e.genre||'Classic'],initials:(e.title||'Book').split(/\s+/).slice(0,2).map(p=>p[0]).join(''),description:e.description||`Read the complete ${e.title} by ${e.author}, right here on ReadShelf.`,language:e.language||'English',sourcePage:'Project Gutenberg (locally hosted ReadShelf edition)'+(/^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(e.sourcePage||'')?' — '+e.sourcePage:''),originalSource:'Project Gutenberg',viewability:'ALL_PAGES',featured:true}));
  const remote = new Map(), pending = new Map();
  const KEY='readshelf:gutenberg:metadata:v1', REMOTE=/^gutenberg-([1-9]\d{0,7})$/;
  function remoteId(id){return REMOTE.exec(String(id||''))?.[1]||'';}
  function epubPath(id){return `/api/gutenberg?action=epub&id=${remoteId(id)}`;}
  function safeCover(url){try{const u=new URL(url);return u.protocol==='https:'&&['www.gutenberg.org','gutenberg.org','gutenberg.pglaf.org','mirror.cs.odu.edu'].includes(u.hostname)&&!u.username&&!u.password&&!u.port?u.href:'';}catch{return '';}}
  function authorName(s){const p=String(s||'').split(', ');return p.length===2?`${p[1]} ${p[0]}`:p.join(', ');}
  function genreOf(b){const h=[...(b.bookshelves||[]),...(b.subjects||[])].join(' ').toLowerCase();return /science fiction/.test(h)?'Science Fiction':/detective|mystery/.test(h)?'Mystery':/horror|ghost stories/.test(h)?'Horror':/fantasy|fairy tales/.test(h)?'Fantasy':/romance|love stories/.test(h)?'Romance':/adventure/.test(h)?'Adventure':/history|historical/.test(h)?'Historical Fiction':/fiction|novels|short stories/.test(h)?'Fiction':/poetry|poems/.test(h)?'Poetry':/philosophy|ethics/.test(h)?'Philosophy':'Classic';}
  function convert(b){
    if(!b||!/^\d{1,8}$/.test(String(b.id))||!b.title)return null;
    const id=`gutenberg-${b.id}`;if(!remoteId(id))return null;
    const author=(b.authors||[]).map(a=>authorName(a.name)).filter(Boolean).join('; ')||'Unknown author';
    const genre=genreOf(b), subjects=(b.subjects||[]).slice(0,40), shelves=(b.bookshelves||[]).slice(0,30);
    return {id,title:String(b.title),author,genre,language:'English',year:'',pages:0,thumbnail:safeCover(b.cover),source:'gutenberg',sourcePage:`Project Gutenberg eBook #${b.id} (public domain in the United States)`,gutenbergId:Number(b.id),epubPath:epubPath(id),availableOnReadShelf:true,viewability:'ALL_PAGES',featured:false,sample:[],tags:['Project Gutenberg',genre],subjects,shelves,downloadCount:Number(b.download_count)||0,initials:String(b.title).split(/\s+/).slice(0,2).map(x=>x[0]).join(''),description:b.summaries?.[0]||`Full English-language public-domain edition of ${b.title} from Project Gutenberg.${subjects.length?' Subjects: '+subjects.slice(0,5).join('; ')+'.':''}`};
  }
  function put(b){const book=convert(b);if(book){remote.set(book.id,book);return book;}return null;}
  let cache={};try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))cache=x;for(const [id,b] of Object.entries(cache)){if(remoteId(id)&&Date.now()-b.at<7*86400000)put(b.raw);else delete cache[id];}}catch{cache={};}
  function remember(raw){const book=put(raw);if(!book)return null;cache[book.id]={raw,at:Date.now()};return book;}
  function persist(){try{const entries=Object.entries(cache).sort((a,b)=>b[1].at-a[1].at).slice(0,180);cache=Object.fromEntries(entries);localStorage.setItem(KEY,JSON.stringify(cache));}catch{}}
  function sameWork(a,b){const title=normalize(a.title), other=normalize(b.title);const short=x=>normalize(String(x||'').split(/[:;]|\$b/i)[0]);const match=title===other||short(a.title)===short(b.title);const aa=normalize(a.author),bb=normalize(b.author);return match&&(!aa||!bb||aa===bb||aa.includes(bb)||bb.includes(aa)||aa.split(' ').some(x=>x.length>3&&bb.split(' ').includes(x)));}
  function findForBook(book){if(!book)return null;return books.find(b=>b.id===book.id)||remote.get(book.id)||books.find(b=>{const a=normalize(book.author), c=normalize(b.author);return normalize(b.title)===normalize(book.title)&&(a===c||a.includes(c)||c.includes(a));})||null;}
  const starter=window.READSHELF_BOOKS||[], overrides=new Map(books.map(b=>[b.id,b]));
  window.READSHELF_BOOKS=starter.map(b=>overrides.has(b.id)?{...b,...overrides.get(b.id)}:b).concat(books.filter(b=>!starter.some(s=>s.id===b.id)));
  // Cached remote metadata supports browser refreshes and shelf snapshots; do not add
  // these records to the featured home-page catalog or replace an installed edition.
  async function request(params){const res=await fetch('/api/gutenberg?'+new URLSearchParams(params),{signal:AbortSignal.timeout?AbortSignal.timeout(18000):undefined});if(!res.ok)throw Error('Gutenberg is temporarily unavailable.');return res.json();}
  async function list({page=1,search='',topic=''}={}){const data=await request({action:'list',page:String(page),search,topic});const results=(data.results||[]).map(remember).filter(Boolean);persist();return {results,next:data.next||null};}
  async function resolve(id){const num=remoteId(id);if(!num)return books.find(b=>b.id===id)||null;if(pending.has(id))return pending.get(id);const task=(async()=>{try{const raw=await request({action:'book',id:num});const b=remember(raw);persist();return b;}catch(e){if(remote.has(id))return remote.get(id);throw e;}finally{pending.delete(id);}})();pending.set(id,task);return task;}
  window.ReadShelfEbooks={all:()=>books.slice(),findById:id=>books.find(b=>b.id===id)||remote.get(id)||null,findForBook,normalize};
  window.ReadShelfGutenberg={list,resolve,remoteId,epubPath,sameWork,cached:()=>[...remote.values()]};
})();
