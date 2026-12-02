/* Render history on My Shelf and rule-based recommendations on the homepage. */
(function(){
  'use strict';
  const $=s=>document.querySelector(s);
  const app=window.ReadShelf;
  if(!app)return;
  const historyList=$('#rsReadingHistory'), recGrid=$('#rsRecommendations');
  if(!historyList&&!recGrid)return;
  const availability=new Map();
  let generation=0;
  async function available(book){
    if(!/^assets\/ebooks\/[a-z0-9-]+\.epub$/.test(book.epubPath||'')) return false;
    if(!availability.has(book.id)) availability.set(book.id,fetch(book.epubPath,{method:'HEAD',cache:'no-cache'}).then(r=>r.ok && !/text\/html/i.test(r.headers.get('content-type')||'')).catch(()=>false));
    return availability.get(book.id);
  }
  function setMessage(el,text){el.replaceChildren();const p=document.createElement('p');p.className='rs-empty';p.textContent=text;el.append(p);}
  function renderHistory(rows,catalog){
    if(!historyList)return;
    historyList.replaceChildren();
    if(!rows.length){setMessage(historyList,'No reading history yet. Open a complete book to get started.');return;}
    const byId=new Map(catalog.map(b=>[b.id,b]));
    for(const row of rows){
      const b=byId.get(row.bookId);if(!b)continue;
      const article=document.createElement('article');article.className='rs-history-item';
      const a=document.createElement('a');a.href=`book.html?id=${encodeURIComponent(b.id)}`;a.textContent=b.title;
      const detail=document.createElement('p');const date=row.lastOpenedAt?.toDate?.();
      detail.textContent=`${b.author} · ${date instanceof Date && !Number.isNaN(+date)?date.toLocaleString():'Recently opened'}`;
      const count=document.createElement('small');count.textContent=`Opened ${Math.max(1,Number(row.openCount)||1)} time(s)`;
      article.append(a,detail,count);historyList.append(article);
    }
    if(!historyList.childElementCount)setMessage(historyList,'No current catalog titles in your reading history.');
  }
  async function init(){
    const ticket=++generation;
    const user=app.getUser();const uid=user?.id||'';
    const catalog=window.ReadShelfEbooks?.all?.()||[];
    let history=[],favorites=[],historyFailed=false;
    if(uid && app.isConfigured()){
      const [h,p]=await Promise.allSettled([window.ReadShelfHistory.list(),window.ReadShelfBackend.getProfile(uid)]);
      if(h.status==='fulfilled')history=h.value;else historyFailed=true;
      if(p.status==='fulfilled' && Array.isArray(p.value?.favoriteGenres))favorites=p.value.favoriteGenres;
    }
    if(ticket!==generation || (app.getUser()?.id||'')!==uid)return;
    if(historyList){if(!uid)setMessage(historyList,'Sign in to save and view your reading history.');else if(historyFailed)setMessage(historyList,'Reading history is temporarily unavailable. Try refreshing.');else renderHistory(history,catalog);}
    if(!recGrid)return;
    const ranked=window.ReadShelfRecommendationRules.rank(catalog,{favoriteGenres:favorites,history,progress:app.getProgress(),shelf:app.getShelf()});
    const chosen=[];
    // Try highest-scoring unseen books first; don't advertise missing EPUBs.
    for(let i=0;i<ranked.length&&chosen.length<3;i+=4){
      const batch=ranked.slice(i,i+4);const checks=await Promise.all(batch.map(x=>available(x.book)));
      batch.forEach((x,j)=>{if(checks[j]&&chosen.length<3)chosen.push(x);});
    }
    if(ticket!==generation || (app.getUser()?.id||'')!==uid)return;
    if(!chosen.length){setMessage(recGrid,'No unread available recommendations right now. Browse the catalog for more books.');return;}
    recGrid.innerHTML=chosen.map(x=>app.bookCard(x.book)).join('');
    [...recGrid.querySelectorAll('.book-card')].forEach((card,i)=>{const p=document.createElement('p');p.className='rs-reason';p.textContent=chosen[i].reason;card.querySelector('.book-card-body')?.append(p);});
    const label=$('#rsRecommendationNote');if(label)label.textContent=chosen.some(x=>x.score>0)?'Based on your preferred genres, reading activity and saved books. Unmatched suggestions are labeled Explore a classic.':'Explore available classics. Set favorite genres in Profile to personalize these suggestions.';
    app.syncShelfButtons();
  }
  function start(){init().catch(e=>{console.warn('ReadShelf discovery:',e);if(recGrid)setMessage(recGrid,'Recommendations temporarily unavailable.');});}
  if(app.isReady())start();else window.addEventListener('readshelf:ready',start,{once:true});
  window.addEventListener('readshelf:shelfchange',start);
})();
