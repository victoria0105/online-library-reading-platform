/* A single access policy for Google Books search, cards and details. */
(function (root) {
  'use strict';
  function safeGoogleUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const u = new URL(value.replace(/^http:/i, 'https:'));
      const host = u.hostname.toLowerCase();
      if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
      if (!(host === 'play.google.com' || host === 'books.google.com' || /^books\.google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2}|cat)$/.test(host))) return '';
      return u.href;
    } catch { return ''; }
  }
  function isGoogle(book) { return book?.source === 'google' || String(book?.id || '').startsWith('google:'); }
  function assess(book = {}) {
    const checked = book.accessChecked === true;
    const state = checked && ['ALL_PAGES','PARTIAL','NO_PAGES'].includes(book.viewability) ? book.viewability : 'UNKNOWN';
    const full = state === 'ALL_PAGES';
    const preview = state === 'PARTIAL';
    const link = full || preview ? (safeGoogleUrl(book.webReaderLink) || safeGoogleUrl(book.previewLink)) : '';
    return { state, full: full && !!link, preview: preview && !!link, link,
      embeddable: checked && book.embeddable === true,
      publicDomain: checked && book.publicDomain === true,
      country: checked && /^[A-Z]{2}$/.test(book.accessCountry || '') ? book.accessCountry : '',
      infoLink: safeGoogleUrl(book.infoLink) };
  }
  root.ReadShelfAccess = { assess, safeGoogleUrl, isGoogle };
  if (typeof module !== 'undefined') module.exports = root.ReadShelfAccess;
})(typeof window !== 'undefined' ? window : globalThis);
