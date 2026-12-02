/* Deterministic, explainable recommendation prototype; no model or third-party calls. */
(function(root){
  'use strict';
  const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g,' ');
  function genre(s) { const g=norm(s); return ['sci-fi','scifi','science-fiction'].includes(g)?'science fiction':g; }
  function rank(catalog, {favoriteGenres=[], history=[], progress={}, shelf=[]}={}) {
    const known = new Map(catalog.map(b=>[b.id,b]));
    const seen = new Set([...shelf,...history.map(h=>h.bookId),...Object.keys(progress).filter(id=>Number(progress[id])>0)]);
    const weights = new Map();
    const bump=(g,n)=>{ g=genre(g); if(g && g!=='book') weights.set(g,(weights.get(g)||0)+n); };
    for(const g of new Set(favoriteGenres.map(genre))) bump(g,5);
    // Each book supplies at most one activity weight, even if repeatedly opened.
    const signals=new Set([...history.map(h=>h.bookId),...Object.keys(progress).filter(id=>Number(progress[id])>0)]);
    for(const id of signals) bump(known.get(id)?.genre,3);
    for(const id of new Set(shelf)) if(!signals.has(id)) bump(known.get(id)?.genre,1);
    const classic = weights.get('classics')||weights.get('classic')||0;
    return catalog.filter(b=>b.availableOnReadShelf===true && b.epubPath && b.id!=='readshelf-demo' && !seen.has(b.id))
      .map(b=>{ const g=genre(b.genre); const exact=weights.get(g)||0;
        const historical = g==='historical fiction' ? (weights.get('fiction')||0)*0.5 : g==='fiction' ? (weights.get('historical fiction')||0)*0.5 : 0;
        const score=exact+historical+classic;
        return {book:b,score,reason:exact||historical?`Matches your interest in ${b.genre}`:classic?'Matches your interest in classics':'Explore a classic'};
      }).sort((a,b)=>b.score-a.score || a.book.title.localeCompare(b.book.title));
  }
  root.ReadShelfRecommendationRules={rank};
  if(typeof module!=='undefined') module.exports=root.ReadShelfRecommendationRules;
})(typeof window!=='undefined'?window:globalThis);
