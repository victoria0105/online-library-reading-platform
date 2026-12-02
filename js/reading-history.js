/* Latest successful opening per book, separate from CFI and annotations.
   Existing users/{uid}/readingSessions/{bookId} rules restrict all reads/writes. */
(function () {
  'use strict';
  const version = '13.0.0';
  let sdk;
  function account() { return window.ReadShelf?.getUser?.()?.id || ''; }
  async function services(uid) {
    if (!uid || uid !== account() || !window.ReadShelf?.isConfigured?.()) throw Error('Sign-in required');
    sdk ||= Promise.all(['app','auth','firestore'].map(s => import(`https://www.gstatic.com/firebasejs/${version}/firebase-${s}.js`))).catch(e => { sdk = null; throw e; });
    const [app, auth, fs] = await sdk;
    const instance = app.getApp();
    const a = auth.getAuth(instance);
    if (a.authStateReady) await a.authStateReady();
    if (a.currentUser?.uid !== uid || account() !== uid) throw Error('Account changed');
    return { fs, db: fs.getFirestore(instance) };
  }
  function validId(id) { return typeof id === 'string' && /^[a-z0-9-]{1,120}$/.test(id); }
  async function recordOpen(bookId) {
    const uid = account();
    if (!uid || !window.ReadShelf?.isConfigured?.() || !validId(bookId)) return false;
    const {fs, db} = await services(uid);
    await fs.setDoc(fs.doc(db, 'users', uid, 'readingSessions', bookId), {
      bookId, lastOpenedAt: fs.serverTimestamp(), openCount: fs.increment(1)
    }, {merge:true});
    return true;
  }
  async function list(limit = 20) {
    const uid = account();
    if (!uid || !window.ReadShelf?.isConfigured?.()) return [];
    const {fs, db} = await services(uid);
    const result = await fs.getDocs(fs.query(fs.collection(db,'users',uid,'readingSessions'),
      fs.orderBy('lastOpenedAt','desc'),fs.limit(Math.min(50,Math.max(1,Math.trunc(limit)||20)))));
    if (account() !== uid) return [];
    return result.docs.map(d => ({...d.data(), bookId:d.id}));
  }
  window.ReadShelfHistory = { recordOpen, list };
})();
