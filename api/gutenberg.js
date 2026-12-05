/* ReadShelf's same-origin Gutenberg gateway. No API keys or arbitrary upstream URLs. */
const API = 'https://gutendex.com/books/';
const MIRRORS = ['https://gutenberg.pglaf.org/cache/epub/', 'https://mirror.cs.odu.edu/gutenberg-epub/'];
const LIMIT = 32 * 1024 * 1024;
const ID = /^[1-9]\d{0,7}$/;
function validId(id) { return ID.test(String(id)); }
function eligible(book) { return validId(book?.id) && book.copyright === false && book.languages?.includes('en') && Object.keys(book.formats || {}).some(k => k.split(';')[0] === 'application/epub+zip'); }
function compact(b) {
  const clip = (x,n) => String(x || '').slice(0,n);
  return { id:b.id, title:clip(b.title,500), authors:(b.authors||[]).slice(0,12).map(a=>({name:clip(a.name,150)})), subjects:(b.subjects||[]).slice(0,40).map(x=>clip(x,160)), bookshelves:(b.bookshelves||[]).slice(0,30).map(x=>clip(x,160)), summaries:(b.summaries||[]).slice(0,1).map(x=>clip(x,1800)), download_count:Number(b.download_count)||0, cover:typeof b.formats?.['image/jpeg']==='string' ? b.formats['image/jpeg'] : '' };
}
async function getJSON(url) {
  const r = await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
  if (!r.ok) throw Error('Catalog temporarily unavailable');
  return r.json();
}
function json(res,status,data,cache=false) {
  res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',cache?'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400':'no-store');res.end(JSON.stringify(data));
}
function candidates(b) {
  const id=String(b.id), fmt=Object.entries(b.formats||{}).filter(([k])=>k.split(';')[0]==='application/epub+zip').map(([,v])=>String(v));
  const names=[];
  // Prefer the smaller, text-only edition when explicitly advertised. Keep a stable order.
  for(const [pattern,name] of [[/\.epub\.noimages(?:$|\?)/,`pg${id}.epub`],[/\.epub\.images(?:$|\?)/,`pg${id}-images.epub`],[/\.epub3\.images(?:$|\?)/,`pg${id}-images-3.epub`]]) if(fmt.some(x=>pattern.test(x))) names.push(name);
  for(const name of [`pg${id}.epub`,`pg${id}-images.epub`,`pg${id}-images-3.epub`,`pg${id}-noimages.epub`]) if(!names.includes(name)) names.push(name);
  return names.flatMap(name=>MIRRORS.map(base=>`${base}${id}/${name}`));
}
async function upstreamEpub(book,method) {
  const deadline=Date.now()+(method==='HEAD'?12000:24000);
  for(const url of candidates(book)) {
    if(Date.now()>=deadline)break;
    try {
      const r=await fetch(url,{method,redirect:'error',signal:AbortSignal.timeout(Math.max(1,Math.min(deadline-Date.now(),method==='HEAD'?3500:10000))),headers:{Accept:'application/epub+zip, application/octet-stream'}});
      const type=r.headers.get('content-type')||'', size=Number(r.headers.get('content-length'))||0;
      if(!r.ok || /text\/html|text\/plain|json/i.test(type) || size>LIMIT){await r.body?.cancel();continue;}
      if(method==='HEAD') return {size};
      // Bound memory even if the origin does not send Content-Length.
      const reader=r.body?.getReader(); if(!reader)continue;
      const chunks=[];let total=0;
      try { while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>LIMIT)throw Error('EPUB too large');chunks.push(Buffer.from(value));} }
      catch(e){await reader.cancel().catch(()=>{});throw e;}
      const bytes=Buffer.concat(chunks,total);
      if(bytes.length<100 || bytes.readUInt32LE(0)!==0x04034b50)continue;
      return {bytes,size:total};
    } catch(e) { /* try the next approved mirror/edition */ }
  }
  return null;
}
module.exports=async function handler(req,res){
  res.setHeader('X-Content-Type-Options','nosniff');
  const method=req.method||'GET';
  if(!['GET','HEAD'].includes(method)){res.setHeader('Allow','GET, HEAD');return json(res,405,{error:'Method not allowed'});}
  const q=new URL(req.url,'https://readshelf.invalid').searchParams, action=q.get('action')||'list', id=q.get('id')||'';
  try {
    if(action==='book'||action==='epub'){
      if(!validId(id))return json(res,400,{error:'Invalid Gutenberg ID'});
      const b=await getJSON(API+id);
      if(!eligible(b))return json(res,404,{error:'No eligible English public-domain EPUB'});
      if(action==='book')return json(res,200,compact(b),true);
      const file=await upstreamEpub(b,method);
      if(!file)return json(res,503,{error:'The EPUB mirror is temporarily unavailable. Please try again later.'});
      res.statusCode=200;res.setHeader('Content-Type','application/epub+zip');
      res.setHeader('Content-Disposition',`inline; filename="pg${id}.epub"`);
      res.setHeader('Cache-Control',method==='HEAD'?'no-store':'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
      if(method==='HEAD')return res.end();
      // Stream binary chunks; do not encode in JSON or use a single buffered response.
      for(let i=0;i<file.bytes.length;i+=65536){if(!res.write(file.bytes.subarray(i,i+65536)))await new Promise(resolve=>res.once('drain',resolve));}return res.end();
    }
    if(action!=='list'||method!=='GET')return json(res,400,{error:'Invalid catalog request'});
    const page=Number(q.get('page')||1);if(!Number.isInteger(page)||page<1||page>1000)return json(res,400,{error:'Invalid page'});
    const url=new URL(API);for(const [k,v] of Object.entries({languages:'en',copyright:'false',mime_type:'application/epub+zip',sort:'popular',page:String(page)}))url.searchParams.set(k,v);
    for(const k of ['search','topic']){const v=(q.get(k)||'').trim().slice(0,120);if(v)url.searchParams.set(k,v);}
    const b=await getJSON(url);return json(res,200,{results:(b.results||[]).filter(eligible).map(compact),next:b.next?page+1:null},true);
  }catch(e){return json(res,503,{error:'Project Gutenberg catalog is temporarily unavailable. Please try again later.'});}
};
