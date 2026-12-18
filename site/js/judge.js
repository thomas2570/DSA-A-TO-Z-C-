/* Browser judge: runs the submitted function against test cases.
   Preferred path = Web Worker (a runaway loop can be killed).
   Fallback = same code on the main thread (no kill switch). */
(function () {
  "use strict";

  var WORKER_SRC = [
    "function jsonClone(v){ try { return typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)); } catch(e){ return v; } }",
    "function show(v){",
    "  try {",
    "    if (v === undefined) return 'undefined';",
    "    var s = JSON.stringify(v);",
    "    if (s === undefined) s = String(v);",
    "    return s.length > 600 ? s.slice(0, 600) + '…' : s;",
    "  } catch(e){ return String(v); }",
    "}",
    "function same(a, b, floatTol){",
    "  if (floatTol && typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6;",
    "  return show(a) === show(b);",
    "}",
    "self.onmessage = async function (ev) {",
    "  var d = ev.data, results = [], logs = [], fn = null, fatal = null;",
    "  var realLog = console.log;",
    "  function pushLog(args){ if (logs.length < 40) logs.push(Array.prototype.map.call(args, show).join(' ')); }",
    "  console.log = function(){ pushLog(arguments); };",
    "  try {",
    "    var factory = new Function('\"use strict\";\\n' + d.code + '\\n;return (typeof ' + d.fn + ' === \"function\") ? ' + d.fn + ' : (typeof solve === \"function\" ? solve : null);');",
    "    fn = factory();",
    "  } catch (err) {",
    "    fatal = 'Error while loading your code: ' + (err && err.message ? err.message : String(err));",
    "  }",
    "  if (!fatal && typeof fn !== 'function') fatal = 'No function named `' + d.fn + '` was found. Keep the signature from the starter code.';",
    "  if (!fatal) {",
    "    for (var i = 0; i < d.tests.length; i++) {",
    "      var t = d.tests[i];",
    "      var args = jsonClone(t.args);",
    "      var t0 = (self.performance || Date).now();",
    "      try {",
    "        var val = fn.apply(null, args);",
    "        if (val && typeof val.then === 'function') val = await val;",
    "        var ok = same(val, t.expected, t.float);",
    "        results.push({ ok: ok, got: show(val), expected: show(t.expected), ms: Math.round(((self.performance || Date).now() - t0) * 100) / 100 });",
    "      } catch (err) {",
    "        results.push({ ok: false, got: null, expected: show(t.expected), error: (err && err.message) ? err.message : String(err), ms: 0 });",
    "      }",
    "    }",
    "  }",
    "  console.log = realLog;",
    "  self.postMessage({ fatal: fatal, results: results, logs: logs });",
    "};"
  ].join("\n");

  var workerUrl = null;
  function getWorkerUrl() {
    if (workerUrl) return workerUrl;
    try {
      workerUrl = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    } catch (e) { workerUrl = null; }
    return workerUrl;
  }

  function localRun(payload) {
    // Fallback: same contract, no isolation.
    var results = [], logs = [], fn = null, fatal = null;
    var realLog = console.log;
    function show(v) {
      try {
        if (v === undefined) return "undefined";
        var s = JSON.stringify(v);
        if (s === undefined) s = String(v);
        return s.length > 600 ? s.slice(0, 600) + "…" : s;
      } catch (e) { return String(v); }
    }
    console.log = function () { if (logs.length < 40) logs.push(Array.prototype.map.call(arguments, show).join(" ")); };
    try {
      var factory = new Function('"use strict";\n' + payload.code +
        "\n;return (typeof " + payload.fn + ' === "function") ? ' + payload.fn +
        ' : (typeof solve === "function" ? solve : null);');
      fn = factory();
    } catch (err) {
      fatal = "Error while loading your code: " + (err && err.message ? err.message : String(err));
    }
    if (!fatal && typeof fn !== "function") fatal = "No function named `" + payload.fn + "` was found.";
    if (!fatal) {
      for (var i = 0; i < payload.tests.length; i++) {
        var t = payload.tests[i];
        var args;
        try { args = JSON.parse(JSON.stringify(t.args)); } catch (e) { args = t.args; }
        var t0 = performance.now();
        try {
          var val = fn.apply(null, args);
          var ok = t.float && typeof val === "number" && typeof t.expected === "number"
            ? Math.abs(val - t.expected) <= 1e-6
            : show(val) === show(t.expected);
          results.push({ ok: ok, got: show(val), expected: show(t.expected), ms: Math.round((performance.now() - t0) * 100) / 100 });
        } catch (err) {
          results.push({ ok: false, got: null, expected: show(t.expected), error: err && err.message ? err.message : String(err), ms: 0 });
        }
      }
    }
    console.log = realLog;
    return { fatal: fatal, results: results, logs: logs, isolated: false };
  }


  /* Sandboxes that forbid eval (no 'unsafe-eval') run the code in a
     sandboxed srcdoc iframe: inline scripts are allowed there, and removing
     the iframe kills whatever is running inside it. */
  function iframeRun(payload) {
    var limit = payload.timeout || 6000;
    var nonce = "n" + Math.random().toString(36).slice(2);
    var testsJson = JSON.stringify(payload.tests || []).replace(/</g, "\u003c");
    var userCode = String(payload.code || "").replace(/<\/script/gi, "<\/script");

    var html =
      '<!doctype html><meta charset="utf-8">' +
      "<script>window.__AZ__={logs:[],nonce:" + JSON.stringify(nonce) + "};" +
      "console.log=function(){var a=window.__AZ__;if(a.logs.length>=40)return;" +
      "a.logs.push(Array.prototype.map.call(arguments,function(v){try{var s=JSON.stringify(v);" +
      "return s===undefined?String(v):s;}catch(e){return String(v);}}).join(' '));};" +
      "window.onerror=function(m){window.__AZ__.loadError=m;};<" + "/script>" +
      '<script type="application/json" id="az-data">' + testsJson + "<" + "/script>" +
      "<script>\n" + userCode + "\n<" + "/script>" +
      "<script>(function(){" +
      "function show(v){try{if(v===undefined)return'undefined';var s=JSON.stringify(v);" +
      "if(s===undefined)s=String(v);return s.length>600?s.slice(0,600)+'…':s;}catch(e){return String(v);}}" +
      "function same(a,b,f){if(f&&typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<=1e-6;" +
      "return show(a)===show(b);}" +
      "function done(m){m.nonce=window.__AZ__.nonce;parent.postMessage(m,'*');}" +
      "var fnName=" + JSON.stringify(payload.fn) + ";" +
      "var fn=window[fnName];" +
      "if(window.__AZ__.loadError){done({fatal:'Syntax error: '+window.__AZ__.loadError,results:[]});return;}" +
      "if(typeof fn!=='function'){var alt=(typeof solve==='function')?solve:null;" +
      "if(alt)fn=alt;else{done({fatal:'No function named `'+fnName+'` was found. Keep the signature from the starter code.',results:[]});return;}}" +
      "var tests=JSON.parse(document.getElementById('az-data').textContent);" +
      "var out=[];" +
      "for(var i=0;i<tests.length;i++){(function(t){" +
      "var args;try{args=JSON.parse(JSON.stringify(t.args));}catch(e){args=t.args;}" +
      "var t0=(self.performance||Date).now();" +
      "try{var val=fn.apply(null,args);" +
      "out.push({ok:same(val,t.expected,t.float),got:show(val),expected:show(t.expected),ms:Math.round(((self.performance||Date).now()-t0)*100)/100});}" +
      "catch(err){out.push({ok:false,got:null,expected:show(t.expected),error:(err&&err.message)?err.message:String(err),ms:0});}" +
      "})(tests[i]);}" +
      "done({fatal:null,results:out,logs:window.__AZ__.logs});" +
      "})();<" + "/script>";

    return new Promise(function (resolve) {
      var frame = document.createElement("iframe");
      var settled = false;
      var timer;
      frame.setAttribute("sandbox", "allow-scripts");
      frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
      frame.srcdoc = html;

      function finish(out) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        window.removeEventListener("message", onMsg);
        try { frame.remove(); } catch (e) {}
        resolve(out);
      }
      function onMsg(ev) {
        if (ev.source !== frame.contentWindow) return;
        var d = ev.data || {};
        if (d.nonce !== nonce) return;
        finish({ fatal: d.fatal || null, results: d.results || [], logs: d.logs || [], isolated: true, frame: true });
      }
      window.addEventListener("message", onMsg);
      timer = setTimeout(function () {
        finish({ fatal: "Time limit exceeded — over " + limit / 1000 + "s. Check for an infinite loop.", results: [], logs: [], timedOut: true, isolated: true });
      }, limit);
      document.body.appendChild(frame);
    });
  }

  var evalAllowed = (function () {
    try { new Function("return 1"); return true; } catch (e) { return false; }
  })();
  var forceIframe = /(?:^|[?&])noeval=1/.test(location.search);

  function run(payload) {
    if (!evalAllowed || forceIframe) return iframeRun(payload);
    var tests = payload.tests || [];
    var limit = payload.timeout || 5000;
    var url = getWorkerUrl();

    if (!url || typeof Worker === "undefined") {
      return Promise.resolve(localRun(payload));
    }

    return new Promise(function (resolve) {
      var settled = false;
      var worker;
      var timer;
      try {
        worker = new Worker(url);
      } catch (e) {
        resolve(localRun(payload));
        return;
      }
      function finish(out) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { worker.terminate(); } catch (e) {}
        resolve(out);
      }
      timer = setTimeout(function () {
        finish({ fatal: "Time limit exceeded — your code ran for over " + limit / 1000 + "s. Check for an infinite loop.", results: [], logs: [], timedOut: true, isolated: true });
      }, limit);

      worker.onmessage = function (ev) {
        var d = ev.data || {};
        finish({ fatal: d.fatal || null, results: d.results || [], logs: d.logs || [], isolated: true });
      };
      worker.onerror = function () {
        // The sandbox may block blob workers (CSP). Same result, no kill switch.
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { worker.terminate(); } catch (e) {}
        var out;
        try { out = localRun(payload); } catch (e) {
          out = { fatal: String(e && e.message || e), results: [], logs: [], isolated: false };
        }
        out.isolated = false;
        resolve(out);
      };
      worker.postMessage({
        code: String(payload.code || ""),
        fn: payload.fn,
        tests: tests.map(function (t) { return { args: t.args, expected: t.expected, float: !!t.float }; })
      });
    });
  }

  window.Judge = { run: run, localRun: localRun, source: WORKER_SRC };
})();
