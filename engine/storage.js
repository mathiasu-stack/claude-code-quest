// Safe storage: the first script of the page.
//
// localStorage and sessionStorage can be blocked (private window, cookies
// switched off) or full. Every other file simply reads and writes them, so
// this file puts a thin copy in front of both: a write the browser refuses is
// kept in memory instead, the game goes on, and window.SafeStorage says what
// is wrong. app.js shows that to the player (events `ccq-storage-problem` and
// `ccq-storage-ok` on window).
//
// When only localStorage refuses, the unsaved values also go to
// sessionStorage, so a reload of the same tab still finds them.
(function () {
  var RESCUE = 'ccq_unsaved';
  var problem = null; // null | { kind: 'blocked' | 'full' }

  function real(name) { try { return window[name] || null; } catch (e) { return null; } }

  function kindOf(err) {
    return err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22)
      ? 'full' : 'blocked';
  }

  // `onFail(err)` after a refused write, `onSaved()` after an accepted one.
  function facade(store, onFail, onSaved) {
    var mem = new Map(); // key -> value the browser did not take (null = removed)
    function flush() {
      if (!store) return false;
      var ok = true;
      mem.forEach(function (v, k) {
        try { if (v === null) store.removeItem(k); else store.setItem(k, v); mem.delete(k); }
        catch (e) { ok = false; }
      });
      return ok;
    }
    function keys() {
      var out = [];
      try { for (var i = 0; store && i < store.length; i++) out.push(store.key(i)); } catch (e) { /* blocked */ }
      mem.forEach(function (v, k) {
        var at = out.indexOf(k);
        if (v === null) { if (at >= 0) out.splice(at, 1); } else if (at < 0) out.push(k);
      });
      return out;
    }
    var api = {
      getItem: function (k) {
        k = String(k);
        if (mem.has(k)) return mem.get(k);
        try { return store ? store.getItem(k) : null; } catch (e) { return null; }
      },
      setItem: function (k, v) {
        k = String(k); v = String(v);
        try {
          if (!store) throw new Error('storage is blocked');
          store.setItem(k, v);
          mem.delete(k);
        } catch (e) { mem.set(k, v); onFail(e, api); return; }
        if (!mem.size || flush()) onSaved(api);
      },
      removeItem: function (k) {
        k = String(k); mem.delete(k);
        try { if (store) store.removeItem(k); } catch (e) { mem.set(k, null); }
      },
      clear: function () { keys().forEach(api.removeItem); },
      key: function (i) { var k = keys()[i]; return k === undefined ? null : k; },
      get length() { return keys().length; },
    };
    Object.defineProperty(api, '_mem', { value: mem });
    Object.defineProperty(api, '_flush', { value: flush });
    if (typeof Proxy === 'undefined') return api;
    // The other way to use a store, localStorage.some_key, works as well.
    return new Proxy(api, {
      get: function (t, k) { if (k in t || typeof k !== 'string') return t[k]; var v = t.getItem(k); return v === null ? undefined : v; },
      set: function (t, k, v) { t.setItem(k, v); return true; },
      has: function (t, k) { return k in t || t.getItem(k) !== null; },
      deleteProperty: function (t, k) { t.removeItem(k); return true; },
      ownKeys: function (t) { return keys().concat(Reflect.ownKeys(t).filter(function (k) { return !Object.getOwnPropertyDescriptor(t, k).configurable; })); },
      getOwnPropertyDescriptor: function (t, k) {
        var own = Object.getOwnPropertyDescriptor(t, k);
        if (own && !own.configurable) return own;
        var v = typeof k === 'string' ? t.getItem(k) : null;
        return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true };
      },
    });
  }

  function tell(name) {
    window.dispatchEvent(new CustomEvent(name, { detail: problem }));
  }

  var realSession = real('sessionStorage');
  var session = facade(realSession, function () {}, function () {});

  function keepRescue(api) {
    var out = {};
    api._mem.forEach(function (v, k) { out[k] = v; });
    try { if (realSession) realSession.setItem(RESCUE, JSON.stringify(out)); } catch (e) { /* memory only */ }
  }

  var local = facade(real('localStorage'), function (err, api) {
    keepRescue(api);
    if (problem) return;
    problem = { kind: kindOf(err) };
    tell('ccq-storage-problem');
  }, function () {
    if (!problem) return;
    problem = null;
    try { if (realSession) realSession.removeItem(RESCUE); } catch (e) { /* nothing to clear */ }
    tell('ccq-storage-ok');
  });

  try {
    Object.defineProperty(window, 'localStorage', { value: local, configurable: true });
    Object.defineProperty(window, 'sessionStorage', { value: session, configurable: true });
  } catch (e) { /* an old browser: the plain stores stay, app.js still catches errors */ }

  // What this tab could not save before a reload.
  try {
    var kept = JSON.parse((realSession && realSession.getItem(RESCUE)) || 'null');
    if (kept) Object.keys(kept).forEach(function (k) { local._mem.set(k, kept[k]); });
  } catch (e) { /* damaged: ignore */ }

  // One small write at the start finds a blocked or full store straight away.
  function probe() { local.setItem('ccq_probe', '1'); local.removeItem('ccq_probe'); }

  window.SafeStorage = {
    get problem() { return problem; },
    retry: function () { probe(); return !problem; },
  };
  probe();
  // Space may come free, or the player may allow saving, while they play.
  setInterval(function () { if (problem) probe(); }, 15000);
})();
