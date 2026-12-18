/* Progress store: localStorage first, plus a tiny public "recent solves" feed
   on FreePi Sites when the page is served from a published site. */
(function () {
  "use strict";

  var KEY = "azdsa.state.v1";
  var THEME_KEY = "azdsa.theme";

  var state = {
    solved: {},     // slug -> { ts, bestMs }
    attempts: {},   // slug -> { count, lastTs }
    days: {},       // "YYYY-MM-DD" -> accepted count
    drafts: {}      // slug -> code
  };

  function deviceId() {
    try {
      var saved = localStorage.getItem("azdsa.device");
      if (saved) return saved;
    } catch (e) {}
    var raw = [
      navigator.userAgent, navigator.language, screen.width + "x" + screen.height,
      (Intl.DateTimeFormat().resolvedOptions().timeZone || ""), navigator.hardwareConcurrency || 0
    ].join("|");
    var h = 5381;
    for (var i = 0; i < raw.length; i++) h = ((h << 5) + h + raw.charCodeAt(i)) | 0;
    var id = "d" + (h >>> 0).toString(36);
    try { localStorage.setItem("azdsa.device", id); } catch (e) {}
    return id;
  }

  var device = deviceId();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state.solved = parsed.solved || {};
          state.attempts = parsed.attempts || {};
          state.days = parsed.days || {};
          state.drafts = parsed.drafts || {};
        }
      }
    } catch (e) { /* private mode: run in memory */ }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function shiftDay(ymd, delta) {
    var p = ymd.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + delta);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function streak() {
    var n = 0;
    var d = today();
    if (!state.days[d]) d = shiftDay(d, -1);     // streak survives until today ends
    while (state.days[d] > 0) {
      n++;
      d = shiftDay(d, -1);
    }
    return n;
  }

  function lastDays(n) {
    var out = [], d = today();
    for (var i = n - 1; i >= 0; i--) out.push(shiftDay(d, -i));
    return out;
  }

  function isSolved(slug) { return !!state.solved[slug]; }
  function solvedCount() { return Object.keys(state.solved).length; }

  function addAttempt(slug) {
    var a = state.attempts[slug] || { count: 0, lastTs: 0 };
    a.count++;
    a.lastTs = Date.now();
    state.attempts[slug] = a;
    save();
  }

  function markSolved(slug, bestMs) {
    var already = !!state.solved[slug];
    var prev = state.solved[slug] || {};
    state.solved[slug] = {
      ts: prev.ts || Date.now(),
      bestMs: bestMs != null && (prev.bestMs == null || bestMs < prev.bestMs) ? bestMs : prev.bestMs
    };
    if (!already) state.days[today()] = (state.days[today()] || 0) + 1;
    save();
    return !already;
  }

  function mergeSolved(slug, ts) {
    ts = Number(ts) || Date.now();
    if (state.solved[slug]) return false;
    state.solved[slug] = { ts: ts, bestMs: null, cloud: true };
    var d = new Date(ts);
    var key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    state.days[key] = (state.days[key] || 0) + 1;
    save();
    return true;
  }

  function getDraft(slug) { return state.drafts[slug] || null; }
  function setDraft(slug, code) {
    state.drafts[slug] = code;
    save();
  }
  function clearDraft(slug) {
    delete state.drafts[slug];
    save();
  }

  function reset() {
    state = { solved: {}, attempts: {}, days: {}, drafts: {} };
    save();
  }

  function theme() {
    try { return localStorage.getItem(THEME_KEY) || "dark"; } catch (e) { return "dark"; }
  }
  function setTheme(t) {
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  /* ---------- public feed (optional, needs a published site) ---------- */
  var feed = {
    ok: function () {
      return !!(window.freepi && window.freepi.db && window.freepi.db.collection);
    },
    add: function (slug, difficulty) {
      return feed.ready().then(function (ok) {
        if (!ok) return false;
        return window.freepi.db.collection("solves").add({
          slug: slug, difficulty: difficulty, ts: Date.now(), device: device
        }).then(function () { return true; }).catch(function () { return false; });
      });
    },
    ready: function () {
      if (feed.ok()) return Promise.resolve(true);
      return new Promise(function (resolve) {
        var waited = 0;
        (function tick() {
          if (feed.ok()) return resolve(true);
          if (waited >= 5000) return resolve(false);
          waited += 250;
          setTimeout(tick, 250);
        })();
      });
    },
    recent: function () {
      return feed.ready().then(function (ok) {
        if (!ok) return [];
        return window.freepi.db.collection("solves").list({ limit: 40 })
          .then(function (res) {
            var rows = (res && res.rows) || [];
            return rows.map(function (r) { return r && r.data ? r.data : r; });
          })
          .catch(function () { return []; });
      });
    }
  };

  window.Store = {
    state: state, device: device,
    load: load, save: save,
    isSolved: isSolved, solvedCount: solvedCount,
    addAttempt: addAttempt, markSolved: markSolved,
    streak: streak, today: today, lastDays: lastDays,
    getDraft: getDraft, setDraft: setDraft, clearDraft: clearDraft,
    mergeSolved: mergeSolved,
    reset: reset, theme: theme, setTheme: setTheme,
    feed: feed
  };
  load();
})();
