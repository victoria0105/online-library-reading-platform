/* Google access metadata and actions: never treat embeddability as full access. */
(function(){
  'use strict';
  const detail=document.querySelector('#bookDetail');if(!detail)return;
  function enhance(){
    const id=new URLSearchParams(location.search).get('id')||'pride-and-prejudice';
    const book=window.ReadShelf?.findBook(id), actions=detail.querySelector('.detail-actions');
    if(!book||!actions||actions.dataset.rsAccessEnhanced)return;
    actions.dataset.rsAccessEnhanced='1';
    const description=detail.querySelector('.detail-description');
    if(description && window.ReadShelfGoogleBooks?.cleanDescription){description.textContent=window.ReadShelfGoogleBooks.cleanDescription(book.description);description.style.whiteSpace='pre-line';}
    const policy=window.ReadShelfAccess;if(!policy.isGoogle(book))return;
    const a=policy.assess(book);
    const title=detail.querySelector('.availability-row strong'), note=detail.querySelector('.availability-row div > span');
    const heading=a.full?'Full view available on Google Books':a.preview?'Preview available on Google Books':a.state==='NO_PAGES'?'No public reading access':'Reading access not confirmed';
    if(title)title.textContent=heading;
    if(note)note.textContent=(a.full?'All pages are reported viewable; reading takes place on Google Books.':a.preview?'Only a limited preview is reported available.':a.state==='NO_PAGES'?'Google Books reports no viewable pages for this edition.':'No verified reading link is available.')+(a.country?` Access region: ${a.country}.`:'')+(a.publicDomain?' Reported public domain in the access region.':'')+(a.embeddable?' Embedded Viewer eligible (not embedded in ReadShelf).':'');
    const meta=detail.querySelector('.availability-row.muted-row div > span');if(meta)meta.textContent=`Viewability: ${a.state} · Embeddable: ${book.accessChecked===true?(a.embeddable?'Yes':'No'):'Unknown'}`;
    const primary=actions.querySelector('.detail-read-btn');
    const link=document.createElement('a');link.className='btn btn-primary detail-read-btn';
    if(a.link){link.href=a.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent=a.full?'Read on Google Books ↗':'Preview on Google Books ↗';}
    else{link.href=`browse.html?q=${encodeURIComponent(book.title)}&access=free`;link.textContent='Find a free-to-read edition →';}
    if(primary)primary.replaceWith(link);else actions.prepend(link);
    if(a.infoLink){const info=document.createElement('a');info.className='btn btn-secondary google-info-link';info.href=a.infoLink;info.target='_blank';info.rel='noopener noreferrer';info.textContent='View book information ↗';actions.append(info);}
  }
  new MutationObserver(enhance).observe(detail,{childList:true});enhance();
})();
