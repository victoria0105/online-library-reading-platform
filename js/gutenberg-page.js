/* Resolve shared Gutenberg IDs before the original details or reader script starts. */
(function(){
  'use strict';
  const page=document.currentScript?.dataset.page, id=new URLSearchParams(location.search).get('id')||'', pg=window.ReadShelfGutenberg;
  function load(path){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=path;script.onload=resolve;script.onerror=()=>reject(Error('Could not load '+path));document.body.append(script);});}
  function error(message){const target=document.querySelector(page==='reader'?'#readerStatus':'#bookDetail');if(target){target.textContent='';target.hidden=false;target.classList.add('error');const p=document.createElement('p');p.textContent=message;const retry=document.createElement('a');retry.href=location.href;retry.textContent='Retry';const back=document.createElement('a');back.href='browse.html?source=gutenberg';back.textContent='Browse other books';target.append(p,retry,document.createTextNode(' · '),back);}}
  async function start(){
    const remote=pg?.remoteId(id);if(remote){
      const target=document.querySelector(page==='reader'?'#readerStatus':'#bookDetail');if(target)target.textContent='Loading Project Gutenberg edition…';
      let book;try{book=await pg.resolve(id);}catch(e){error('Gutenberg could not be reached. Please retry.');return;}if(!book){error('This public-domain EPUB is unavailable.');return;}
      // Add metadata before existing details, history, and shelf logic uses the ID.
      window.ReadShelf?.registerBooks([book]);
      if(page==='reader'&&typeof window.ePub==='function'){
        // EPUB.js must treat the API route as a ZIP even though its URL has no .epub suffix.
        const original=window.ePub;window.ePub=new Proxy(original,{apply(fn,receiver,args){if(args[0]===book.epubPath)return Reflect.apply(fn,receiver,[args[0],{...(args[1]||{}),openAs:'epub'}]);return Reflect.apply(fn,receiver,args);}});
        const note=document.querySelector('#readerSourceNote');if(note){const wording=`Complete Project Gutenberg eBook #${remote}, delivered through ReadShelf. Reading position, highlights and bookmarks sync when signed in.`;const observer=new MutationObserver(()=>{if(note.textContent!==wording)note.textContent=wording;});observer.observe(note,{childList:true,characterData:true,subtree:true});note.textContent=wording;}
      }
    }
    if(page==='reader'){await load('js/reader.js');await load('js/reader-fullscreen.js');}
    else if(page==='details'){await load('js/book.js');await load('js/book-enhancements.js');await load('js/book-reader-buttons.js?v=20261208-availability');}
  }
  start().catch(e=>{console.error(e);error('Unable to load this page. Please retry.');});
})();
