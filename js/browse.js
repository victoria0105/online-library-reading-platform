/* ReadShelf Browse: installed editions, Gutenberg and Google Books. */
(function(){
  'use strict';
  function init(){
    const app=window.ReadShelf, pg=window.ReadShelfGutenberg, google=window.ReadShelfGoogleBooks;
    const grid=document.querySelector('#browseGrid'), input=document.querySelector('#browseSearch'), genre=document.querySelector('#genreFilter'), count=document.querySelector('#resultCount'), empty=document.querySelector('#browseEmpty'), status=document.querySelector('#browseStatus');
    if(!grid||!input||!genre||!count||!empty||!status)return;
    const installed=window.ReadShelfEbooks?.all()||[], params=new URLSearchParams(location.search), sources=['all','readshelf','gutenberg','google'];
    const topics={'Classic':'','Romance':'romance','Mystery':'mystery','Science Fiction':'science fiction','Fantasy':'fantasy','Horror':'horror','Adventure':'adventure','Fiction':'fiction','Poetry':'poetry','Philosophy':'philosophy','Historical Fiction':'historical fiction'};
    for(const g of ['Historical Fiction','Poetry','Philosophy'])if(![...genre.options].some(x=>x.value===g)){const o=document.createElement('option');o.textContent=g;genre.append(o);}
    input.value=params.get('q')||'';genre.value=[...genre.options].some(x=>x.value===params.get('genre'))?params.get('genre'):'All';
    let source=sources.includes(params.get('source'))?params.get('source'):'all', timer, generation=0;
    const filterRow=document.createElement('div');filterRow.className='rs-catalog-filters';
    const sourceLabel=document.createElement('label');sourceLabel.className='rs-source-label';sourceLabel.textContent='Book source';
    const select=document.createElement('select');select.className='field';select.setAttribute('aria-label','Book source');
    for(const [value,label] of [['all','All sources'],['readshelf','ReadShelf Editions'],['gutenberg','Project Gutenberg'],['google','Google Books']]){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);}select.value=source;sourceLabel.append(select);
    const accessLabel=document.createElement('label');accessLabel.className='readable-only-control';const access=document.createElement('input');access.type='checkbox';access.id='freeBooksOnly';access.checked=params.get('access')!=='all';const accessText=document.createElement('span');accessText.textContent='Only books available to read for free';accessLabel.append(access,accessText);filterRow.append(sourceLabel,accessLabel);document.querySelector('.browse-toolbar')?.after(filterRow);
    const intro=document.querySelector('.page-hero h1 + p');if(intro)intro.textContent='Explore ReadShelf Editions, popular public-domain books from Project Gutenberg, and Google Books. Search by title, author, or genre.';
    grid.className='rs-catalog-sections';
    function section(title,subtitle,hasMore){
      const root=document.createElement('section');root.className='rs-catalog-section';const heading=document.createElement('div');heading.className='rs-catalog-heading';const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=subtitle;heading.append(h,p);
      const note=document.createElement('p');note.className='rs-catalog-note';note.setAttribute('role','status');
      const cards=document.createElement('div');cards.className='book-grid';root.append(heading,note,cards);let more;
      if(hasMore){more=document.createElement('button');more.className='btn btn-secondary catalog-load-more';more.type='button';more.hidden=true;root.append(more);}grid.append(root);return {root,note,cards,more};
    }
    const local=section('ReadShelf Editions','Your curated collection with exclusive ReadShelf covers.',false);
    const gutenberg=section('Popular on Project Gutenberg','Free complete English-language editions, ordered by download popularity.',true);
    const googleSection=section('Google Books','More editions and reading options from Google Books.',true);
    let state;
    function matches(b){const q=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), hay=[b.title,b.author,b.genre,...(b.tags||[]),...(b.subjects||[]),...(b.shelves||[])].join(' ').toLowerCase();if(!q.every(w=>hay.includes(w)))return false;if(genre.value==='All')return true;if(genre.value==='Classic')return b.source!=='google'||/classic|literature/.test(hay);return hay.includes(genre.value.toLowerCase());}
    function enabled(s){return source==='all'||source===s;}
    function syncUrl(){const u=new URL(location.href);for(const [k,v] of [['q',input.value.trim()],['genre',genre.value==='All'?'':genre.value],['source',source==='all'?'':source],['access',access.checked?'free':'all']]){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);}history.replaceState(null,'',u.pathname+u.search);}
    function paint(){
      const L=installed.filter(matches), P=state.pg.slice(0,state.visible), G=state.google.filter(b=>(!access.checked||window.ReadShelfAccess.assess(b).full)&&!state.pg.some(x=>pg.sameWork(x,b)));
      const groups=[[local,L,'readshelf'],[gutenberg,P,'gutenberg'],[googleSection,G,'google']];let total=0;
      for(const [s,books,key] of groups){s.root.hidden=!enabled(key);if(!s.root.hidden)total+=books.length;s.cards.innerHTML=books.map(app.bookCard).join('');}
      local.note.textContent=L.length?`${L.length} ${L.length===1?'edition':'editions'}`:'No matching ReadShelf Editions.';
      gutenberg.note.textContent=state.pgError?(P.length?'Showing available cached results. More books could not be loaded.':'Gutenberg could not be reached. Select Retry to try again.'):state.pgBusy?'Loading popular books…':P.length?`${P.length} books · free EPUB editions`:'No matching Gutenberg EPUBs.';
      googleSection.note.textContent=state.googleError?(G.length?'Showing previously loaded Google results.':'Google Books is temporarily unavailable.'):state.googleBusy?'Searching Google Books…':G.length?`${G.length} books shown`:'No matching Google Books editions.';
      gutenberg.more.hidden=!(state.pgBusy||state.pgError||state.pgNext||state.pg.length>state.visible);gutenberg.more.disabled=state.pgBusy;gutenberg.more.textContent=state.pgBusy?'Loading…':state.pgError?'Retry Gutenberg':'Load more Gutenberg books';
      googleSection.more.hidden=!(state.googleBusy||state.googleError||state.googleNext);googleSection.more.disabled=state.googleBusy;googleSection.more.textContent=state.googleBusy?'Loading…':state.googleError?'Retry Google Books':'Load more Google Books';
      count.textContent=`${total} ${total===1?'book':'books'} shown`;empty.hidden=total!==0||state.pgBusy||state.googleBusy||state.pgError||state.googleError;
      status.textContent=source==='readshelf'?'Complete ReadShelf Editions.':source==='gutenberg'?'Project Gutenberg · public-domain English EPUBs.':source==='google'?'Google Books · access varies by edition.':'ReadShelf Editions · Project Gutenberg · Google Books';
      app.syncShelfButtons();
    }
    function acceptRemote(b,existing){return !installed.some(x=>pg.sameWork(x,b))&&!existing.some(x=>x.id===b.id||pg.sameWork(x,b));}
    async function morePG(initial=false){
      const s=state;if(s.pgBusy)return;s.pgBusy=true;const retry=s.pgError;s.pgError=false;const target=initial?50:retry?s.visible:s.visible+30;s.visible=target;paint();
      try{if(retry&&s.pgNext===1)s.pg=[];let attempts=0;while(s.pg.length<target&&s.pgNext&&attempts++<5){const batch=await pg.list({page:s.pgNext,search:s.query,topic:topics[s.genre]||''});if(state!==s)return;for(const b of batch.results){if(acceptRemote(b,s.pg))s.pg.push(b);}s.pgNext=batch.next;app.registerBooks(s.pg);} }
      catch(e){if(state!==s)return;s.pgError=true;console.warn('Gutenberg browse:',e);if(!s.pg.length){const cached=pg.cached().filter(matches).sort((a,b)=>b.downloadCount-a.downloadCount);for(const b of cached)if(acceptRemote(b,s.pg))s.pg.push(b);app.registerBooks(s.pg);}}
      finally{if(state===s){s.pgBusy=false;paint();}}
    }
    async function moreGoogle(){const s=state;if(s.googleBusy)return;s.googleBusy=true;s.googleError=false;paint();try{if(!google?.isConfigured())throw Error('Not configured');const q=s.query||`subject:${topics[s.genre]||'fiction'}`;const batch=await google.search(q,{maxResults:20,startIndex:s.googleOffset,filter:access.checked?'free-ebooks':undefined});if(state!==s)return;s.googleOffset+=batch.length;s.googleNext=batch.length===20&&s.googleOffset<200;for(const b of batch){if(!s.google.some(x=>x.id===b.id)&&!installed.some(x=>pg.sameWork(x,b))&&!s.pg.some(x=>pg.sameWork(x,b)))s.google.push(b);}app.registerBooks(s.google);}catch(e){if(state!==s)return;s.googleError=true;s.googleNext=false;console.warn('Google Books browse:',e);}finally{if(state===s){s.googleBusy=false;paint();}}}
    function refresh(){clearTimeout(timer);generation++;source=select.value;state={generation,query:input.value.trim(),genre:genre.value,pg:[],visible:50,pgNext:1,pgBusy:false,pgError:false,google:[],googleOffset:0,googleNext:true,googleBusy:false,googleError:false};syncUrl();paint();if(enabled('gutenberg'))void morePG(true);if(enabled('google'))void moreGoogle();}
    input.addEventListener('input',()=>{clearTimeout(timer);state={...state,pgBusy:false,googleBusy:false};timer=setTimeout(refresh,350);});
    genre.addEventListener('change',refresh);select.addEventListener('change',refresh);access.addEventListener('change',refresh);gutenberg.more.addEventListener('click',()=>morePG(false));googleSection.more.addEventListener('click',moreGoogle);refresh();
  }
  if(window.ReadShelf?.isReady())init();else window.addEventListener('readshelf:ready',init,{once:true});
})();
