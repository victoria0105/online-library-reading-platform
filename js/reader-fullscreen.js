/* Distraction-free EPUB reading. Reuse the current rendition and its resize
 * listener, so changing the page layout does not open a new reading session. */
(function () {
  'use strict';
  const viewer = document.getElementById('epubViewer');
  const status = document.getElementById('readerStatus');
  const row = document.querySelector('.reader-location-row');
  if (!viewer || !status || !row || document.getElementById('readerFullscreen')) return;
  const root = document.documentElement;
  const button = document.createElement('button');
  button.id = 'readerFullscreen';
  button.type = 'button';
  button.className = 'rs-fullscreen-button';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-controls', 'epubViewer');
  button.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"/></svg><span>Full screen</span>';
  row.append(button);
  const label = button.querySelector('span');
  const path = button.querySelector('path');
  const currentFullscreen = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  let active = false;
  let nativeOwned = false;
  let pending = false;
  let resizeTimer;
  let priorScroll = 0;
  function resizeReader() {
    // EPUB.js 0.3.93 listens to window resize for percentage-size renditions
    // and redisplays the last CFI. Delay until the CSS dimensions settle.
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }
  function setMode(on) {
    if (active === on) return;
    active = on;
    if (on) priorScroll = window.scrollY;
    document.body.classList.toggle('rs-reading-focus', on);
    button.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Exit full screen' : 'Full screen';
    path.setAttribute('d', on ? 'M4 9h5V4M20 9h-5V4M15 20v-5h5M9 20v-5H4' : 'M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5');
    button.title = on ? 'Exit full screen (Esc)' : 'Read without distractions';
    window.scrollTo({top: on ? 0 : priorScroll, behavior:'instant'});
    resizeReader();
  }
  function ready() {
    const loaded = status.hidden && !viewer.hidden;
    button.disabled = !loaded;
    if (!loaded && active) void exit();
  }
  async function enter() {
    if (pending || button.disabled || active) return;
    pending = true;
    setMode(true);
    // Request native fullscreen directly from the click. If not available
    // (including iPhone Safari), the CSS focus mode remains usable.
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    try {
      if (!currentFullscreen() && request && document.fullscreenEnabled !== false) {
        await request.call(root);
        nativeOwned = currentFullscreen() === root;
      }
    } catch (_) { nativeOwned = false; }
    finally { pending = false; resizeReader(); }
  }
  async function exit() {
    if (pending) return;
    pending = true;
    try {
      if (nativeOwned && currentFullscreen() === root) {
        const close = document.exitFullscreen || document.webkitExitFullscreen;
        if (close) await close.call(document);
      }
    } catch (_) {
      // CSS focus mode can still be exited if native fullscreen exit fails.
    } finally {
      nativeOwned = false;
      setMode(false);
      pending = false;
      resizeReader();
    }
  }
  function fullscreenChanged() {
    if (active && currentFullscreen() === root) nativeOwned = true;
    else if (active && nativeOwned && !currentFullscreen()) {
      nativeOwned = false;
      setMode(false);
    }
    resizeReader();
  }
  button.addEventListener('click', () => { if (active) void exit(); else void enter(); });
  document.addEventListener('fullscreenchange', fullscreenChanged);
  document.addEventListener('webkitfullscreenchange', fullscreenChanged);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active && !currentFullscreen()) void exit();
  });
  const observer = new MutationObserver(ready);
  observer.observe(status, {attributes:true, attributeFilter:['hidden']});
  observer.observe(viewer, {attributes:true, attributeFilter:['hidden']});
  ready();
})();
