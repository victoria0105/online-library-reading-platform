/* Offer an installed edition only after its actual EPUB responds successfully. */
(function(){
  'use strict';
  const detail=document.getElementById('bookDetail');if(!detail)return;
  async function update(){
    const id=new URLSearchParams(location.search).get('id')||'pride-and-prejudice';
    const book=window.ReadShelf?.findBook(id);const actions=detail.querySelector('.detail-actions');
    if(!book||!actions||actions.dataset.readerLinked)return;actions.dataset.readerLinked='1';
    const google=window.ReadShelfAccess.isGoogle(book),local=window.ReadShelfEbooks?.findForBook(book);
    const title=detail.querySelector('.availability-row strong'),note=detail.querySelector('.availability-row div > span');
    if(!google){const primary=actions.querySelector('.detail-read-btn');if(primary){const pending=document.createElement('button');pending.className='btn btn-primary detail-read-btn';pending.disabled=true;pending.textContent='Checking full text…';primary.replaceWith(pending);}}
    let available=false;
    if(local && /^assets\/ebooks\/[a-z0-9-]+\.epub$/.test(local.epubPath||'')){try{const r=await fetch(local.epubPath,{method:'HEAD',cache:'no-cache'});available=r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'');}catch{}}
    if(!actions.isConnected)return;
    if(available){const link=document.createElement('a');link.className=google?'btn btn-secondary rs-local-edition':'btn btn-primary detail-read-btn';link.href=`reader.html?id=${encodeURIComponent(local.id)}`;link.textContent=google?'Read separate ReadShelf edition →':'Read full book on ReadShelf →';if(google)actions.append(link);else{actions.querySelector('.detail-read-btn')?.replaceWith(link);if(title)title.textContent='Complete book available on ReadShelf';if(note)note.textContent='Read the locally hosted EPUB with bookmarks, highlights, notes and saved progress.';}}
    else if(!google){const link=document.createElement('a');link.className='btn btn-secondary detail-read-btn';link.href='browse.html?access=free';link.textContent='Browse other books';actions.querySelector('.detail-read-btn')?.replaceWith(link);if(title)title.textContent='Full text unavailable';if(note)note.textContent='The EPUB is missing or could not be reached. Try again later or browse other books.';}
  }
  new MutationObserver(()=>{update().catch(console.warn);}).observe(detail,{childList:true});update().catch(console.warn);
})();
