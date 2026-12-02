/* Local editions keep their in-site reader. Google cards respect their own access state. */
(function(){
  'use strict';
  const app=window.ReadShelf,catalog=window.ReadShelfEbooks;if(!app||!catalog)return;
  const original=app.bookCard;
  app.bookCard=function(book){
    let html=original(book);
    if(window.ReadShelfAccess.isGoogle(book))return html;
    const local=catalog.findForBook(book);
    const href=local?`reader.html?id=${encodeURIComponent(local.id)}`:`book.html?id=${encodeURIComponent(book.id)}`;
    return html.replace(/<a class="btn btn-primary btn-small"[^>]*>[\s\S]*?<\/a>/,`<a class="btn btn-primary btn-small" href="${href}">${local?'Read on ReadShelf':'Details'}</a>`);
  };
})();
