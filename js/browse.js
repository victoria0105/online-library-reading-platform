/* Browse: curated Project Gutenberg editions + Google Books; live Gutenberg discovery disabled. */
(function(){
  'use strict';
  function init(){
    const app=window.ReadShelf, pg=window.ReadShelfGutenberg, google=window.ReadShelfGoogleBooks;
    const grid=document.querySelector('#browseGrid'), input=document.querySelector('#browseSearch'), genre=document.querySelector('#genreFilter'), count=document.querySelector('#resultCount'), empty=document.querySelector('#browseEmpty'), status=document.querySelector('#browseStatus');
    if(!grid||!input||!genre||!count||!empty||!status)return;
    const installed=window.ReadShelfEbooks?.all()||[], params=new URLSearchParams(location.search), sources=['all','readshelf','google'];
    const topics={'Classic':'','Romance':'romance','Mystery':'mystery','Science Fiction':'science fiction','Fantasy':'fantasy','Horror':'horror','Adventure':'adventure','Fiction':'fiction','Poetry':'poetry','Philosophy':'philosophy','Historical Fiction':'historical fiction'};
    for(const g of ['Historical Fiction','Poetry','Philosophy'])if(![...genre.options].some(x=>x.value===g)){const o=document.createElement('option');o.textContent=g;genre.append(o);}
    input.value=params.get('q')||'';genre.value=[...genre.options].some(x=>x.value===params.get('genre'))?params.get('genre'):'All';
    let source=params.get('source')==='gutenberg'?'readshelf':sources.includes(params.get('source'))?params.get('source'):'all', timer, generation=0;
    const filterRow=document.createElement('div');filterRow.className='rs-catalog-filters';
    const sourceLabel=document.createElement('label');sourceLabel.className='rs-source-label';sourceLabel.textContent='Book source';
    const select=document.createElement('select');select.className='field';select.setAttribute('aria-label','Book source');
    for(const [value,label] of [['all','All sources'],['readshelf','ReadShelf Editions (Project Gutenberg)'],['google','Google Books']]){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);}select.value=source;sourceLabel.append(select);
    const accessLabel=document.createElement('label');accessLabel.className='readable-only-control';const access=document.createElement('input');access.type='checkbox';access.id='freeBooksOnly';access.checked=params.get('access')!=='all';const accessText=document.createElement('span');accessText.textContent='Only books available to read for free';accessLabel.append(access,accessText);filterRow.append(sourceLabel,accessLabel);document.querySelector('.browse-toolbar')?.after(filterRow);
    const intro=document.querySelector('.page-hero h1 + p');if(intro)intro.textContent='Explore our curated ReadShelf Editions — complete public-domain books from Project Gutenberg, hosted directly on ReadShelf with custom covers. Discover additional titles through Google Books.';
    grid.className='rs-catalog-sections';
    function section(title,subtitle,hasMore){
      const root=document.createElement('section');root.className='rs-catalog-section';const heading=document.createElement('div');heading.className='rs-catalog-heading';const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=subtitle;heading.append(h,p);
      const note=document.createElement('p');note.className='rs-catalog-note';note.setAttribute('role','status');
      const cards=document.createElement('div');cards.className='book-grid';root.append(heading,note,cards);let more;
      if(hasMore){more=document.createElement('button');more.className='btn btn-secondary catalog-load-more';more.type='button';more.hidden=true;root.append(more);}grid.append(root);return {root,heading,note,cards,more};
    }
    const local=section('ReadShelf Editions','Complete public-domain EPUBs from Project Gutenberg, hosted on ReadShelf with custom illustrated covers.',false);
    const credit=document.createElement('a');credit.href='https://www.gutenberg.org/';credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='About Project Gutenberg ↗';credit.className='text-link';local.heading.append(credit);
    const googleSection=section('Google Books','Discover additional editions. Full reading access and previews depend on Google Books.',true);
    let state;
    function matches(b){const q=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), hay=[b.title,b.author,b.genre,...(b.tags||[]),...(b.subjects||[]),...(b.shelves||[])].join(' ').toLowerCase();if(!q.every(w=>hay.includes(w)))return false;if(genre.value==='All')return true;if(genre.value==='Classic')return b.source!=='google'||/classic|literature/.test(hay);return hay.includes(genre.value.toLowerCase());}
    function enabled(s){return source==='all'||source===s;}
    function syncUrl(){const u=new URL(location.href);for(const [k,v] of [['q',input.value.trim()],['genre',genre.value==='All'?'':genre.value],['source',source==='all'?'':source],['access',access.checked?'free':'all']]){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);}history.replaceState(null,'',u.pathname+u.search);}
    function paint(){
      const L=installed.filter(matches), G=state.google.filter(b=>!access.checked||window.ReadShelfAccess.assess(b).full);
      const groups=[[local,L,'readshelf'],[googleSection,G,'google']];let total=0;
      for(const [s,books,key] of groups){s.root.hidden=!enabled(key);if(!s.root.hidden)total+=books.length;s.cards.innerHTML=books.map(app.bookCard).join('');}
      local.note.textContent=L.length?`${L.length} ${L.length===1?'edition':'editions'} · Project Gutenberg`:'No matching ReadShelf Editions.';
      googleSection.note.textContent=state.googleError?(G.length?'Showing previously loaded Google Books results.':'Google Books is temporarily unavailable. Try again or browse ReadShelf Editions.'):state.googleBusy?'Searching Google Books…':G.length?'':'No matching Google Books editions.';
      googleSection.note.hidden=!googleSection.note.textContent;
      googleSection.more.hidden=!(state.googleBusy||state.googleError||state.googleNext);googleSection.more.disabled=state.googleBusy;googleSection.more.textContent=state.googleBusy?'Loading…':state.googleError?'Retry Google Books':'Load more Google Books';
      // Only the curated collection has a meaningful fixed count. Google results are paginated.
      count.hidden=source!=='readshelf';
      count.textContent=source==='readshelf'?`${L.length} ${L.length===1?'book':'books'} shown`:'';
      empty.hidden=total!==0||(enabled('google')&&(state.googleBusy||state.googleError));
      status.textContent=source==='readshelf'?'ReadShelf Editions · locally hosted books from Project Gutenberg.':source==='google'?'Google Books · access varies by edition.':'ReadShelf Editions (Project Gutenberg) · Google Books';
      app.syncShelfButtons();
    }
    async function moreGoogle(){const s=state;if(s.googleBusy)return;s.googleBusy=true;s.googleError=false;paint();try{if(!google?.isConfigured())throw Error('Not configured');const q=s.query||`subject:${topics[s.genre]||'fiction'}`;const batch=await google.search(q,{maxResults:20,startIndex:s.googleOffset,filter:access.checked?'free-ebooks':undefined});if(state!==s)return;s.googleOffset+=batch.length;s.googleNext=batch.length===20&&s.googleOffset<200;for(const b of batch){if(!s.google.some(x=>x.id===b.id)&&!installed.some(x=>(pg?.sameWork(x,b)??(x.id===b.id))))s.google.push(b);}app.registerBooks(s.google);}catch(e){if(state!==s)return;s.googleError=true;s.googleNext=false;console.warn('Google Books browse:',e);}finally{if(state===s){s.googleBusy=false;paint();}}}
    function refresh(){clearTimeout(timer);generation++;source=select.value;state={generation,query:input.value.trim(),genre:genre.value,google:[],googleOffset:0,googleNext:true,googleBusy:false,googleError:false};syncUrl();paint();if(enabled('google'))void moreGoogle();}
    input.addEventListener('input',()=>{clearTimeout(timer);state={...state,googleBusy:false};timer=setTimeout(refresh,350);});
    genre.addEventListener('change',refresh);select.addEventListener('change',refresh);access.addEventListener('change',refresh);googleSection.more.addEventListener('click',moreGoogle);refresh();
  }
  if(window.ReadShelf?.isReady())init();else window.addEventListener('readshelf:ready',init,{once:true});
})();
