/* Keep installed and remotely discovered EPUBs distinct from Google access. */
(function(){
  'use strict';
  const app=window.ReadShelf,catalog=window.ReadShelfEbooks;if(!app||!catalog)return;
  if(/(?:^|\/)shelf(?:\.html)?$/.test(location.pathname))app.registerBooks(window.ReadShelfGutenberg?.cached()||[]);
  const original=app.bookCard;
  app.bookCard=function(book){
    const html=original(book);
    if(window.ReadShelfAccess.isGoogle(book))return html;
    // Remote EPUB availability is checked on the details page before offering Read.
    const remote=window.ReadShelfGutenberg?.remoteId(book.id),local=catalog.findForBook(book);
    const href=remote?`book.html?id=${encodeURIComponent(book.id)}`:local?`reader.html?id=${encodeURIComponent(local.id)}`:`book.html?id=${encodeURIComponent(book.id)}`;
    return html.replace(/<a\s+class="btn btn-primary btn-small"[^>]*>[\s\S]*?<\/a>/,`<a class="btn btn-primary btn-small" href="${href}">${remote?'Check &amp; read':local?'Read on ReadShelf':'Details'}</a>`);
  };
})();
