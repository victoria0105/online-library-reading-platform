/* Verify the actual EPUB before offering Read. Installed and Gutenberg books share the reader. */
(function(){
  'use strict';
  const detail=document.getElementById('bookDetail');if(!detail)return;
  async function update(){
    const id=new URLSearchParams(location.search).get('id')||'pride-and-prejudice';
    const book=window.ReadShelf?.findBook(id),actions=detail.querySelector('.detail-actions');
    if(!book||!actions||actions.dataset.readerLinked)return;actions.dataset.readerLinked='1';
    const google=window.ReadShelfAccess.isGoogle(book),local=window.ReadShelfEbooks?.findForBook(book),pg=window.ReadShelfGutenberg,remote=!!pg?.remoteId(local?.id);
    const title=detail.querySelector('.availability-row strong'),note=detail.querySelector('.availability-row:not(.muted-row) > div > span');
    if(local && !google){const meta=detail.querySelector('.availability-row.muted-row');if(meta){const label=meta.querySelector('strong'),info=meta.querySelector(':scope > div > span');if(label)label.textContent='Project Gutenberg';if(info){info.textContent=remote?'English public-domain EPUB · United States':'Public-domain EPUB · hosted on ReadShelf · custom ReadShelf cover';if(!remote){const a=document.createElement('a');const match=String(local.sourcePage||'').match(/https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/);a.href=match?match[0]:'https://www.gutenberg.org/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Project Gutenberg ↗';info.append(document.createTextNode(' · '),a);}}}}
    if(!google){const primary=actions.querySelector('.detail-read-btn');if(primary){const pending=document.createElement('button');pending.className='btn btn-primary detail-read-btn';pending.disabled=true;pending.textContent='Checking full text…';primary.replaceWith(pending);}if(remote&&title)title.textContent='Checking Gutenberg EPUB';}
    let available=false;
    if(local && (remote?local.epubPath===pg.epubPath(local.id):/^assets\/ebooks\/[a-z0-9-]+\.epub$/.test(local.epubPath||''))){try{const r=await fetch(local.epubPath,{method:'HEAD',cache:'no-cache'});available=r.ok&&(remote?/application\/epub\+zip/i.test(r.headers.get('content-type')||''):!/text\/html/i.test(r.headers.get('content-type')||''));}catch{}}
    if(!actions.isConnected)return;
    if(available){const link=document.createElement('a');link.className=google?'btn btn-secondary rs-local-edition':'btn btn-primary detail-read-btn';link.href=`reader.html?id=${encodeURIComponent(local.id)}`;link.textContent=google?'Read separate ReadShelf edition →':'Read full book on ReadShelf →';if(google)actions.append(link);else{actions.querySelector('.detail-read-btn')?.replaceWith(link);if(title)title.textContent='Complete book available on ReadShelf';if(note)note.textContent=remote?'Read the complete Gutenberg EPUB here with bookmarks, highlights, notes and saved progress.':'Read the complete Project Gutenberg EPUB, hosted directly on ReadShelf, with bookmarks, highlights, notes and saved progress.';}}
    else if(!google){const link=document.createElement(remote?'button':'a');link.className='btn btn-secondary detail-read-btn';if(remote){link.type='button';link.textContent='Retry availability';link.addEventListener('click',()=>{delete actions.dataset.readerLinked;void update();});}else{link.href='browse.html?access=free';link.textContent='Browse other books';}actions.querySelector('.detail-read-btn')?.replaceWith(link);if(title)title.textContent='Full text temporarily unavailable';if(note)note.textContent='The complete EPUB file is unavailable on ReadShelf. Try again later or browse other books.';}
  }
  new MutationObserver(()=>{update().catch(console.warn);}).observe(detail,{childList:true});update().catch(console.warn);
})();
