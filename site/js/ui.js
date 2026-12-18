/* UI helpers: escaping, syntax highlighting, toasts and the code editor. */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------- syntax highlighting ---------- */
  var JS_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|while|do|break|continue|new|class|extends|try|catch|finally|throw|typeof|instanceof|in|of|null|undefined|true|false|this|switch|case|default|delete|void|async|await|yield|static)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;

  var CPP_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#\s*\w+|\b(int|long|double|float|char|bool|void|auto|const|constexpr|unsigned|signed|short|size_t|string|vector|map|set|unordered_map|unordered_set|queue|stack|deque|priority_queue|pair|struct|class|template|typename|public|private|protected|return|if|else|for|while|do|break|continue|switch|case|default|new|delete|using|namespace|include|std|true|false|nullptr|INT_MAX|INT_MIN)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\s*\()/g;

  function highlight(code, lang) {
    var re = lang === "cpp" ? CPP_RE : JS_RE;
    re.lastIndex = 0;
    var out = "", last = 0, m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      var cls = "tok-fn";
      if (m[1]) cls = "tok-cmt";
      else if (m[2]) cls = "tok-str";
      else if (m[3]) cls = "tok-kw";
      else if (m[4]) cls = "tok-num";
      else if (m[5]) cls = "tok-fn";
      else if (lang === "cpp") cls = "tok-kw";
      out += '<span class="' + cls + '">' + esc(m[0]) + "</span>";
      last = m.index + m[0].length;
    }
    out += esc(code.slice(last));
    return out;
  }

  /* ---------- toasts ---------- */
  var toastHost = null;
  function toast(msg, kind) {
    if (!toastHost) toastHost = document.getElementById("toasts");
    if (!toastHost) return;
    var n = document.createElement("div");
    n.className = "toast" + (kind ? " " + kind : "");
    n.textContent = msg;
    toastHost.appendChild(n);
    setTimeout(function () {
      n.style.transition = "opacity .3s, transform .3s";
      n.style.opacity = "0";
      n.style.transform = "translateY(6px)";
      setTimeout(function () { n.remove(); }, 320);
    }, 2600);
  }

  function timeAgo(ts) {
    var s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return s + "s ago";
    if (s < 3600) return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    var d = Math.floor(s / 86400);
    return d === 1 ? "yesterday" : d + "d ago";
  }

  /* ---------- editor ---------- */
  var OPEN = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };

  function makeEditor(host, opts) {
    opts = opts || {};
    host.classList.add("editor-wrap");
    host.innerHTML =
      '<div class="gutter"><div class="gutter-in"></div></div>' +
      '<div class="editor-scroll"><div class="editor-inner">' +
      '<pre class="hl-layer" aria-hidden="true"></pre>' +
      '<textarea class="ed-input" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Code editor"></textarea>' +
      "</div></div>";

    var ta = host.querySelector(".ed-input");
    var pre = host.querySelector(".hl-layer");
    var gutter = host.querySelector(".gutter");
    var gutterIn = host.querySelector(".gutter-in");
    var scroll = host.querySelector(".editor-scroll");
    var inner = host.querySelector(".editor-inner");

    ta.value = opts.value || "";
    ta.readOnly = !!opts.readOnly;

    function render() {
      var code = ta.value;
      pre.innerHTML = highlight(code, "js") + "\n";
      var lines = code.split("\n").length;
      var nums = [];
      for (var i = 1; i <= lines; i++) nums.push(i);
      gutterIn.textContent = nums.join("\n");
      var maxLen = 0;
      code.split("\n").forEach(function (l) { if (l.length > maxLen) maxLen = l.length; });
      inner.style.width = maxLen > 64 ? (maxLen + 4) + "ch" : "100%";
      ta.style.height = "auto";
      var h = Math.max(ta.scrollHeight, host.clientHeight || 0);
      ta.style.height = h + "px";
      pre.style.height = h + "px";
      gutterIn.style.height = h + "px";
    }

    function emit() {
      render();
      if (opts.onChange) opts.onChange(ta.value);
    }

    ta.addEventListener("input", emit);
    ta.addEventListener("scroll", function () { gutter.scrollTop = ta.scrollTop; });
    scroll.addEventListener("scroll", function () { gutter.scrollTop = scroll.scrollTop; });

    ta.addEventListener("keydown", function (e) {
      var s = ta.selectionStart, t = ta.selectionEnd, v = ta.value;

      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          var lineStart = v.lastIndexOf("\n", s - 1) + 1;
          if (v.substr(lineStart, 2) === "  ") {
            ta.value = v.slice(0, lineStart) + v.slice(lineStart + 2);
            ta.selectionStart = ta.selectionEnd = Math.max(lineStart, s - 2);
          }
        } else {
          ta.value = v.slice(0, s) + "  " + v.slice(t);
          ta.selectionStart = ta.selectionEnd = s + 2;
        }
        emit();
        return;
      }

      if (e.key === "Enter") {
        var ls = v.lastIndexOf("\n", s - 1) + 1;
        var line = v.slice(ls, s);
        var indent = (line.match(/^\s*/) || [""])[0];
        var opensBlock = /[{([]\s*$/.test(line);
        var add = opensBlock ? "  " : "";
        e.preventDefault();
        var insert = "\n" + indent + add;
        var after = "";
        // keep a closing bracket on the same line balanced
        if (opensBlock && v.slice(s, s + 1) === "\n" && false) after = "";
        ta.value = v.slice(0, s) + insert + after + v.slice(t);
        ta.selectionStart = ta.selectionEnd = s + insert.length;
        emit();
        return;
      }

      if (OPEN[e.key] && s === t) {
        e.preventDefault();
        var pair = e.key + OPEN[e.key];
        ta.value = v.slice(0, s) + pair + v.slice(t);
        ta.selectionStart = ta.selectionEnd = s + 1;
        emit();
        return;
      }

      if (e.key === "Backspace" && s === t && s > 0) {
        var before = v[s - 1], after2 = v[s];
        if (OPEN[before] && after2 === OPEN[before]) {
          e.preventDefault();
          ta.value = v.slice(0, s - 1) + v.slice(s + 1);
          ta.selectionStart = ta.selectionEnd = s - 1;
          emit();
        }
      }
    });

    render();
    window.addEventListener("resize", render);

    return {
      get: function () { return ta.value; },
      set: function (v) { ta.value = v; render(); },
      focus: function () { ta.focus(); },
      render: render,
      el: ta
    };
  }

  window.UI = { esc: esc, highlight: highlight, toast: toast, timeAgo: timeAgo, makeEditor: makeEditor };
})();
