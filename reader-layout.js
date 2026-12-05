/* ReadShelf: optional single-page and two-page EPUB layouts.
 * Loaded before reader.js. Reuses the existing Book and Rendition;
 * never starts another reading session or modifies the saved data model.
 */
(function () {
  'use strict';
  const viewer = document.getElementById('epubViewer');
  const status = document.getElementById('readerStatus');
  const row = document.querySelector('.reader-location-row');
  const proto = window.ePub?.Book?.prototype;
  if (!viewer || !status || !row || typeof proto?.renderTo !== 'function') return;
  const KEY = 'readshelf:epub-layout:v1';
  const MIN_SPREAD = 720;
  let preference = 'single';
  try { if (localStorage.getItem(KEY) === 'two') preference = 'two'; } catch (_) {}
  let rendition, lastCfi = '', lastSection = '', applied = null, busy = false;
  let firstReady = false;

  const controls = document.createElement('div');
  controls.className = 'rs-page-layout';
  controls.innerHTML = '<div class="rs-page-layout-options" role="group" aria-label="Page layout"><button type="button" data-page-layout="single" aria-pressed="false" disabled><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M9 8h6M9 12h6M9 16h4"/></svg><span>Single page</span></button><button type="button" data-page-layout="two" aria-pressed="false" disabled><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="1.5"/><path d="M12 4v16M5 8h4M5 12h4M15 8h4M15 12h4"/></svg><span>Two pages</span></button></div><span class="rs-page-layout-note" role="status" aria-live="polite" hidden></span>';
  row.append(controls);
  const buttons = [...controls.querySelectorAll('button')];
  const note = controls.querySelector('.rs-page-layout-note');

  function loaded() { return !!rendition && status.hidden && !viewer.hidden; }
  function updateControls() {
    const narrow = viewer.clientWidth < MIN_SPREAD;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.pageLayout === preference));
      button.disabled = busy || !loaded() || !firstReady;
    }
    document.body.classList.toggle('rs-prefers-spread', preference === 'two');
    const spreadVisible = preference === 'two' && !narrow && loaded();
    viewer.classList.toggle('rs-two-page-view', spreadVisible);
    const message = busy ? 'Adjusting pages…' : preference === 'two' && narrow ? 'Single page on this screen; two pages on wider screens.' : '';
    if (note.textContent !== message) note.textContent = message;
    note.hidden = !message;
  }

  // EPUB.js exposes Book.renderTo. Capture only the existing ReadShelf viewer's
  // rendition and restore the method immediately; no second book is created.
  const originalRenderTo = proto.renderTo;
  function capture(element, options) {
    const isViewer = element === 'epubViewer' || element === viewer;
    if (!isViewer) return originalRenderTo.apply(this, arguments);
    if (proto.renderTo === capture) proto.renderTo = originalRenderTo;
    const result = originalRenderTo.call(this, element, options);
    rendition = result;
    // EPUB content has its own stylesheet in each iframe. Prevent imported
    // hover styles (e.g. red links/passages) from overriding the reading theme.
    // Register before the first display so new chapters and spread reflows
    // receive the same fix without modifying the EPUB or saved CFI positions.
    result.hooks.content.register(contents => {
      const doc = contents.document;
      if (!doc?.head || doc.getElementById('rs-stable-reading-hover')) return;
      const style = doc.createElement('style');
      style.id = 'rs-stable-reading-hover';
      style.textContent = 'html body :hover, html body a:hover, html body p:hover, html body span:hover, html body div:hover { color: inherit !important; }';
      doc.head.appendChild(style);
    });
    result.on('relocated', location => { if (location?.start?.cfi) lastCfi = location.start.cfi; if (!firstReady) ready(); });
    result.on('displayed', section => { if (section?.href) lastSection = section.href; if (!firstReady) ready(); });
    return result;
  }
  proto.renderTo = capture;

  function anchor() {
    if (lastCfi) return lastCfi;
    if (rendition?.location?.start?.cfi) return rendition.location.start.cfi;
    try { const loc = rendition.currentLocation(); if (loc?.start?.cfi) return loc.start.cfi; } catch (_) {}
    return lastSection || null;
  }
  function frame() { return new Promise(resolve => requestAnimationFrame(resolve)); }
  async function apply(mode) {
    if (!loaded() || busy) return;
    const target = anchor();
    if (!target) return;
    const old = preference;
    const oldApplied = applied;
    busy = true;
    preference = mode;
    updateControls();
    try {
      // Let the new reading-area width settle before EPUB.js calculates columns.
      await frame(); await frame();
      rendition.spread(mode === 'two' ? 'auto' : 'none', MIN_SPREAD);
      // A spread change at the same width may not trigger EPUB.js's resize path.
      // Clear the visible views and redisplay the exact previous CFI to reflow.
      // Existing rendition hooks, annotations, preferences and saving stay attached.
      rendition.clear();
      await rendition.display(target);
      applied = mode;
      try { localStorage.setItem(KEY, mode); } catch (_) {}
    } catch (error) {
      console.warn('ReadShelf could not change page layout:', error);
      preference = oldApplied || old;
      try {
        rendition.spread(preference === 'two' ? 'auto' : 'none', MIN_SPREAD);
        rendition.clear(); await rendition.display(target);
      } catch (restoreError) { console.warn('Could not restore previous page layout:', restoreError); }
    } finally {
      busy = false;
      updateControls();
    }
  }

  function ready() {
    if (loaded() && !firstReady && anchor()) {
      firstReady = true;
      // The existing reader starts in single-page mode. Apply a saved spread
      // only after it has successfully displayed the original reading position.
      applied = 'single';
      if (preference === 'two') void apply('two');
    }
    updateControls();
  }
  for (const button of buttons) button.addEventListener('click', () => {
    const mode = button.dataset.pageLayout;
    if (mode !== applied) void apply(mode);
  });
  const observer = new MutationObserver(ready);
  observer.observe(status, {attributes:true, attributeFilter:['hidden']});
  observer.observe(viewer, {attributes:true, attributeFilter:['hidden']});
  // Handle a delayed first location report as well as an already-rendered book.
  // The observer normally runs after the initial displayed event.
  if (typeof ResizeObserver === 'function') new ResizeObserver(ready).observe(viewer);
  window.addEventListener('resize', ready);
  document.addEventListener('fullscreenchange', ready);
  document.addEventListener('webkitfullscreenchange', ready);
  updateControls();
})();
