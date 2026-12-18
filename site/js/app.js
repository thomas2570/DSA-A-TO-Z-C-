/* Router, views and the judge wiring. */
(function () {
  "use strict";

  var esc = UI.esc, toast = UI.toast, timeAgo = UI.timeAgo;

  var ALL = window.PROBLEMS.slice().sort(function (a, b) { return a.id - b.id; });
  var BY_SLUG = {};
  ALL.forEach(function (p) { BY_SLUG[p.slug] = p; });
  var TOPICS = [];
  ALL.forEach(function (p) {
    p.topics.forEach(function (t) { if (TOPICS.indexOf(t) < 0) TOPICS.push(t); });
  });
  TOPICS.sort();
  var TOTAL = ALL.length;

  var view = document.getElementById("view");
  var filters = { q: "", diff: "all", topic: "all", status: "all" };
  var editor = null;
  var session = null;      // per-problem editor/judge session
  var draftTimer = null;

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function diffChip(d) { return '<span class="diff ' + d + '">' + cap(d) + "</span>"; }
  function topicChips(list) {
    return list.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("");
  }
  function xpFor(list) {
    return list.reduce(function (n, p) { return n + (Store.isSolved(p.slug) ? p.xp : 0); }, 0);
  }
  function paramsOf(p) {
    var m = /function\s+\w+\s*\(([^)]*)\)/.exec(p.starter || "");
    if (!m) return [];
    return m[1].split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function pretty(v) { return JSON.stringify(v); }

  /* ---------------- shell ---------------- */
  function paintShell() {
    var solved = Store.solvedCount();
    var pct = TOTAL ? Math.round((solved / TOTAL) * 100) : 0;
    var el = document.getElementById("solvedNum");
    if (el) el.textContent = solved;
    el = document.getElementById("totalNum");
    if (el) el.textContent = TOTAL;
    el = document.getElementById("ringSm");
    if (el) el.setAttribute("stroke-dasharray", pct + " 100");
    el = document.getElementById("streakNum");
    if (el) el.textContent = Store.streak();
  }

  function setNav(name) {
    Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === name);
    });
  }

  function applyTheme(t) {
    document.documentElement.className = "theme-" + t;
    Store.setTheme(t);
  }

  /* ---------------- problems list ---------------- */
  function filtered() {
    var q = filters.q.toLowerCase().trim();
    return ALL.filter(function (p) {
      if (filters.diff !== "all" && p.difficulty !== filters.diff) return false;
      if (filters.topic !== "all" && p.topics.indexOf(filters.topic) < 0) return false;
      if (filters.status === "solved" && !Store.isSolved(p.slug)) return false;
      if (filters.status === "todo" && Store.isSolved(p.slug)) return false;
      if (filters.status === "attempted" && !Store.state.attempts[p.slug]) return false;
      if (q) {
        var hay = (p.title + " " + p.slug + " " + p.topics.join(" ")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function renderProblems() {
    setNav("problems");
    document.title = "Problems — A→Z DSA";
    view.className = "view";
    var solved = Store.solvedCount();

    view.innerHTML =
      '<div class="page-head">' +
        '<div><h1 class="page-title">Problems</h1>' +
        '<p class="page-sub">' + TOTAL + ' problems from your A→Z notebook · ' + solved + " solved · " +
        (TOTAL - solved) + " to go</p></div>" +
        '<div class="spacer"></div>' +
        '<a class="btn" href="#/sheet">Open study sheet →</a>' +
      "</div>" +
      '<div class="toolbar">' +
        '<label class="search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' +
        '<input id="q" placeholder="Search title, topic…  ( / )" autocomplete="off" value="' + esc(filters.q) + '"></label>' +
        '<div class="seg" id="diffSeg">' +
          ["all", "easy", "medium", "hard"].map(function (d) {
            return '<button data-diff="' + d + '" class="' + (filters.diff === d ? "on " : "") + (d === "all" ? "all" : d) + '">' + cap(d) + "</button>";
          }).join("") +
        "</div>" +
        '<select id="topicSel"><option value="all">All topics</option>' +
          TOPICS.map(function (t) {
            return '<option value="' + esc(t) + '"' + (filters.topic === t ? " selected" : "") + ">" + esc(t) + "</option>";
          }).join("") +
        "</select>" +
        '<select id="statusSel">' +
          [["all", "Any status"], ["todo", "Not solved"], ["solved", "Solved"], ["attempted", "Attempted"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (filters.status === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") +
        "</select>" +
      "</div>" +
      '<div class="table">' +
        '<div class="thead"><span>Status</span><span>Title</span><span>Difficulty</span>' +
        '<span class="col-topics">Topics</span><span class="col-xp">XP</span></div>' +
        '<div id="rows"></div>' +
      "</div>";

    var q = document.getElementById("q");
    q.addEventListener("input", function () {
      filters.q = q.value;
      paintRows();
    });

    document.getElementById("diffSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-diff]");
      if (!b) return;
      filters.diff = b.getAttribute("data-diff");
      Array.prototype.forEach.call(this.children, function (c) {
        c.classList.toggle("on", c === b);
      });
      paintRows();
    });

    document.getElementById("topicSel").addEventListener("change", function () {
      filters.topic = this.value;
      paintRows();
    });
    document.getElementById("statusSel").addEventListener("change", function () {
      filters.status = this.value;
      paintRows();
    });

    paintRows();
  }

  function paintRows() {
    var host = document.getElementById("rows");
    if (!host) return;
    var list = filtered();

    if (!list.length) {
      host.innerHTML = '<div class="empty"><b>Nothing matches those filters</b>Try clearing the search or picking “All topics”.</div>';
      return;
    }

    host.innerHTML = list.map(function (p) {
      var solved = Store.isSolved(p.slug);
      var tried = Store.state.attempts[p.slug];
      var st = solved ? '<span class="status done" title="Solved">✓</span>'
        : tried ? '<span class="status tried" title="Attempted">◑</span>'
        : '<span class="status">○</span>';
      return '<a class="trow" href="#/problems/' + p.slug + '">' +
        st +
        '<span class="title">' + esc(p.title) + " <small>#" + p.id + "</small></span>" +
        diffChip(p.difficulty) +
        '<span class="topics">' + topicChips(p.topics) + "</span>" +
        '<span class="xp muted">' + p.xp + " xp</span>" +
        "</a>";
    }).join("");
  }

  /* ---------------- solve view ---------------- */
  function renderSolve(slug) {
    var p = BY_SLUG[slug];
    if (!p) {
      view.className = "view";
      view.innerHTML = '<div class="empty"><b>Problem not found</b><a class="btn" href="#/problems" style="margin-top:12px">Back to problems</a></div>';
      return;
    }
    setNav("problems");
    document.title = p.title + " — A→Z DSA";
    view.className = "view flush";

    var solved = Store.isSolved(p.slug);
    var draft = Store.getDraft(p.slug);

    view.innerHTML =
      '<div class="solve-bar">' +
        '<a class="back-link" href="#/problems">← Problems</a>' +
        '<span class="id">#' + p.id + "</span>" +
        "<h1>" + esc(p.title) + "</h1>" +
        diffChip(p.difficulty) +
        '<span class="meta">' + topicChips(p.topics) + "</span>" +
        (solved ? '<span class="chip done-chip">✓ solved</span>' : "") +
        '<div class="right">' +
          '<button class="btn btn-sm btn-ghost" id="resetBtn" title="Restore the starter code">Reset</button>' +
          '<button class="btn btn-sm" id="runBtn" title="Run the sample tests (Ctrl+Enter)">Run ▸</button>' +
          '<button class="btn btn-sm btn-primary" id="submitBtn" title="Run every test (Ctrl+Shift+Enter)">Submit</button>' +
        "</div>" +
      "</div>" +
      '<div class="split">' +
        '<section class="pane pane-left">' +
          '<div class="tabs" id="leftTabs">' +
            '<button data-tab="desc" class="on">Description</button>' +
            '<button data-tab="hints">Hints</button>' +
            '<button data-tab="code">C++ solution</button>' +
          "</div>" +
          '<div class="scroll statement" id="leftBody"></div>' +
        "</section>" +
        '<section class="pane pane-right">' +
          '<div class="editor-bar">' +
            '<span class="lang-pill">JavaScript</span>' +
            '<span class="muted" style="font-size:11.5px">function ' + p.fn + "()</span>" +
            '<div class="right">' +
              '<button class="mini-btn" id="resetDraft" title="Back to starter">↺ starter</button>' +
              '<button class="mini-btn" id="copyBtn" title="Copy code">⧉ copy</button>' +
            "</div>" +
          "</div>" +
          '<div id="editorHost"></div>' +
          '<div class="console empty-state" id="consoleBox">' +
            '<div class="console-head">' +
              '<button data-pane="tests" class="on">Testcase</button>' +
              '<button data-pane="result">Result</button>' +
              '<button data-pane="log">Console</button>' +
            "</div>" +
            '<div class="console-body" id="consoleBody"></div>' +
          "</div>" +
        "</section>" +
      "</div>";

    var leftBody = document.getElementById("leftBody");
    var panes = {
      desc: function () {
        return '<h2>' + esc(p.title) + "</h2>" + p.statement +
          '<div class="examples">' + p.examples.map(function (ex, i) {
            return '<div class="example"><div class="ex-lbl">Example ' + (i + 1) + "</div><pre>" +
              "<b>Input:</b> " + esc(ex.in) + "\n<b>Output:</b> " + esc(ex.out) +
              (ex.note ? "\n<b>Note:</b> " + esc(ex.note) : "") + "</pre></div>";
          }).join("") + "</div>" +
          '<div class="constraints"><h3>Constraints</h3><ul>' +
          p.constraints.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>";
      },
      hints: function () {
        return '<h3 class="sec-h">Hints — open one at a time</h3>' +
          p.hints.map(function (h, i) {
            return '<details class="hint"><summary>Hint ' + (i + 1) + "</summary><p>" + esc(h) + "</p></details>";
          }).join("") +
          '<p class="muted" style="margin-top:16px">' +
          (p.cpp.file
            ? "Reference implementation is in your notebook at <code>" + esc(p.cpp.file) + "</code>."
            : "Reference implementation is on the C++ solution tab. No notebook file for this one yet.") +
          "</p>";
      },
      code: function () {
        return '<div class="cpp-head"><span class="chip">C++</span>' +
          '<span class="cpp-file">' + (p.cpp.file ? esc(p.cpp.file) : "reference solution") + "</span></div>" +
          '<pre class="code-block">' + UI.highlight(p.cpp.code, "cpp") + "</pre>" +
          '<p class="muted" style="margin-top:14px">The judge runs JavaScript. Rewrite the idea in JS in the editor to grade it.</p>';
      }
    };

    function showTab(name) {
      leftBody.innerHTML = panes[name]();
      Array.prototype.forEach.call(document.querySelectorAll("#leftTabs button"), function (b) {
        b.classList.toggle("on", b.getAttribute("data-tab") === name);
      });
      leftBody.scrollTop = 0;
    }
    showTab("desc");
    document.getElementById("leftTabs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-tab]");
      if (b) showTab(b.getAttribute("data-tab"));
    });

    /* editor */
    var host = document.getElementById("editorHost");
    editor = UI.makeEditor(host, {
      value: draft || p.starter,
      onChange: function (code) {
        clearTimeout(draftTimer);
        draftTimer = setTimeout(function () {
          if (code.trim() && code !== p.starter) Store.setDraft(p.slug, code);
          else if (code === p.starter) Store.clearDraft(p.slug);
        }, 400);
        session.code = code;
      }
    });

    session = { problem: p, code: editor.get(), busy: false, ran: null };

    document.getElementById("resetBtn").addEventListener("click", resetCode);
    document.getElementById("resetDraft").addEventListener("click", resetCode);
    document.getElementById("copyBtn").addEventListener("click", function () {
      var code = editor.get();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { toast("Code copied", "ok"); },
          function () { toast("Copy blocked by the browser", "bad"); });
      } else {
        toast("Copy is not available here", "bad");
      }
    });

    function resetCode() {
      editor.set(p.starter);
      session.code = p.starter;
      Store.clearDraft(p.slug);
      toast("Starter code restored");
    }

    /* console */
    var consoleBox = document.getElementById("consoleBox");
    var consoleBody = document.getElementById("consoleBody");
    var currentPane = "tests";

    function setPane(name) {
      currentPane = name;
      Array.prototype.forEach.call(consoleBox.querySelectorAll("[data-pane]"), function (b) {
        b.classList.toggle("on", b.getAttribute("data-pane") === name);
      });
      consoleBox.classList.remove("empty-state");
      paint();
    }

    function sampleText() {
      var names = paramsOf(p);
      return p.tests.slice(0, 2).map(function (t, i) {
        var lines = t.args.map(function (a, k) {
          return "  " + (names[k] || "arg" + (k + 1)) + " = " + pretty(a);
        });
        return "// case " + (i + 1) + "\n" + lines.join("\n");
      }).join("\n\n");
    }

    function paint() {
      if (!session || !session.ran) {
        if (currentPane === "tests") {
          consoleBody.innerHTML = '<pre class="code-block" style="border:0;padding:0;background:none">' +
            esc(sampleText()) + "</pre>";
        } else if (currentPane === "log") {
          consoleBody.innerHTML = '<span class="muted">console.log() output from your code appears here.</span>';
        } else {
          consoleBody.innerHTML = '<span class="muted">Run the sample tests or submit to see results.</span>';
        }
        return;
      }
      var r = session.ran;
      if (currentPane === "log") {
        consoleBody.innerHTML = r.logs && r.logs.length
          ? '<div class="logs" style="border:0;margin:0;padding:0">' + r.logs.map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") + "</div>"
          : '<span class="muted">No console output.</span>';
        return;
      }
      if (currentPane === "tests") {
        consoleBody.innerHTML = '<pre class="code-block" style="border:0;padding:0;background:none">' +
          esc(sampleText()) + "</pre>";
        return;
      }
      consoleBody.innerHTML = resultHtml(r);
    }

    consoleBox.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-pane]");
      if (b) setPane(b.getAttribute("data-pane"));
    });

    setPane("tests");

    /* run / submit */
    function resultHtml(r) {
      var out = "";
      if (r.fatal) {
        out += '<div class="verdict bad">⚠ ' + esc(r.timedOut ? "Time limit exceeded" : "Could not run") +
          '<span class="time">' + (r.isolated === false ? "no sandbox" : "") + "</span></div>";
        out += '<pre class="err-box">' + esc(r.fatal) + "</pre>";
        return out;
      }
      var passed = r.results.filter(function (x) { return x.ok; }).length;
      var all = r.results.length;
      var ok = passed === all && all > 0;
      var totalMs = Math.round(r.results.reduce(function (n, x) { return n + (x.ms || 0); }, 0) * 100) / 100;
      out += '<div class="verdict ' + (ok ? "ok" : "bad") + '">' +
        (ok ? "✓ Accepted" : (r.mode === "submit" ? "✕ Wrong answer" : "✕ Tests failed")) +
        ' <span class="time">' + passed + "/" + all + " passed · " + totalMs + " ms</span></div>";

      r.results.forEach(function (c, i) {
        var row = '<div class="result-case ' + (c.ok ? "" : "fail") + '"><div class="rc-head">' +
          '<span class="' + (c.ok ? "ok" : "bad") + '">' + (c.ok ? "✓" : "✕") + "</span>" +
          "Case " + (i + 1) +
          '<span style="margin-left:auto;color:var(--txt-3)">' + (c.ms != null ? c.ms + " ms" : "") + "</span></div>";
        if (!c.ok) {
          if (c.error) {
            row += '<pre class="err-box">' + esc(c.error) + "</pre>";
          } else {
            row += '<pre><span class="kv">expected:</span> <span class="expected">' + esc(c.expected) + "</span>\n" +
              '<span class="kv">actual:  </span> <span class="actual">' + esc(c.got) + "</span></pre>";
          }
        }
        row += "</div>";
        out += row;
      });
      return out;
    }

    function execute(mode) {
      if (!session || session.busy) return;
      var p2 = session.problem;
      session.busy = true;
      var runBtn = document.getElementById("runBtn");
      var subBtn = document.getElementById("submitBtn");
      runBtn.disabled = subBtn.disabled = true;
      runBtn.textContent = "Running…";

      var tests = mode === "submit" ? p2.tests : p2.tests.slice(0, 2);

      Judge.run({ code: editor.get(), fn: p2.fn, tests: tests, timeout: 6000 }).then(function (r) {
        session.busy = false;
        runBtn.disabled = subBtn.disabled = false;
        runBtn.textContent = "Run ▸";
        session.ran = r;
        session.ran.mode = mode;

        var passed = r.results.filter(function (x) { return x.ok; }).length;
        var allPass = !r.fatal && r.results.length && passed === r.results.length;

        if (mode === "submit") {
          Store.addAttempt(p2.slug);
          if (allPass) {
            var fresh = Store.markSolved(p2.slug, r.results.reduce(function (n, x) { return n + (x.ms || 0); }, 0));
            Store.feed.add(p2.slug, p2.difficulty);
            if (fresh) toast("Accepted — +" + p2.xp + " XP", "ok");
            else toast("Accepted again — nice", "ok");
            var chip = document.querySelector(".solve-bar .right");
            if (chip && !document.querySelector(".done-chip")) {
              var s = document.createElement("span");
              s.className = "chip done-chip";
              s.textContent = "✓ solved";
              chip.parentNode.insertBefore(s, chip);
            }
            paintShell();
          } else {
            toast("Not accepted yet — check the failing cases", "bad");
          }
        }
        setPane("result");
      });
    }

    document.getElementById("runBtn").addEventListener("click", function () { execute("run"); });
    document.getElementById("submitBtn").addEventListener("click", function () { execute("submit"); });

    session.execute = execute;
    editor.focus();
  }

  /* ---------------- dashboard ---------------- */
  function renderDashboard() {
    setNav("dashboard");
    document.title = "Dashboard — A→Z DSA";
    view.className = "view";

    var solved = ALL.filter(function (p) { return Store.isSolved(p.slug); });
    var byDiff = { easy: 0, medium: 0, hard: 0 };
    var totalByDiff = { easy: 0, medium: 0, hard: 0 };
    ALL.forEach(function (p) {
      totalByDiff[p.difficulty]++;
      if (Store.isSolved(p.slug)) byDiff[p.difficulty]++;
    });
    var pct = TOTAL ? Math.round((solved.length / TOTAL) * 100) : 0;
    var attempts = Object.keys(Store.state.attempts).length;
    var xp = xpFor(ALL);
    var streak = Store.streak();

    var topicStats = TOPICS.map(function (t) {
      var list = ALL.filter(function (p) { return p.topics.indexOf(t) >= 0; });
      var done = list.filter(function (p) { return Store.isSolved(p.slug); }).length;
      return { topic: t, done: done, total: list.length };
    }).sort(function (a, b) { return b.done / b.total - a.done / a.total; });

    view.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Dashboard</h1>' +
      '<p class="page-sub">Streaks, coverage and where to go next.</p></div><div class="spacer"></div>' +
      '<a class="btn" href="#/problems">Keep practising →</a></div>' +
      '<div class="dash-grid">' +
        '<div class="card ring-card" style="grid-column: span 5">' +
          '<div class="ring-wrap"><svg class="ring" viewBox="0 0 42 42">' +
            '<circle class="bg" cx="21" cy="21" r="18"></circle>' +
            '<circle class="fg" cx="21" cy="21" r="18" pathLength="100" stroke-dasharray="' + pct + ' 100"></circle>' +
          "</svg><div class=\"ring-num\">" + pct + "%</div></div>" +
          "<div style=\"flex:1\">" +
            '<div style="font-size:22px;font-weight:700;letter-spacing:-.4px">' + solved.length + " / " + TOTAL + " solved</div>" +
            '<div class="muted">' + (TOTAL - solved.length) + " problems left · " + xp + " XP earned</div>" +
            ["easy", "medium", "hard"].map(function (d) {
              var w = totalByDiff[d] ? (byDiff[d] / totalByDiff[d]) * 100 : 0;
              return '<div class="diff-row"><span class="lbl">' + cap(d) + "</span>" +
                '<span class="bar"><i class="' + d + '" style="width:' + w + '%"></i></span>' +
                '<span class="num">' + byDiff[d] + "/" + totalByDiff[d] + "</span></div>";
            }).join("") +
          "</div>" +
        "</div>" +
        '<div style="grid-column: span 7; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px">' +
        [
          { l: "Day streak", v: streak, s: streak ? "Keep it alive today" : "Solve one to start" },
          { l: "Problems tried", v: attempts, s: attempts ? "distinct problems" : "no attempts yet" },
          { l: "XP", v: xp, s: "of " + ALL.reduce(function (n, p) { return n + p.xp; }, 0) + " available" }
        ].map(function (k) {
          return '<div class="card kpi" style="min-width:0">' +
            '<div class="k-lbl">' + k.l + '</div><div class="k-val">' + k.v + '</div>' +
            '<div class="k-sub">' + k.s + "</div></div>";
        }).join("") + "</div>" +
        '<div class="card pad" style="grid-column: span 7">' +
          '<h3 class="sec-h">Topic coverage</h3><div class="topic-grid">' +
          topicStats.map(function (t) {
            var w = Math.round((t.done / t.total) * 100);
            return '<a class="topic-cell" href="#/problems" data-topic="' + esc(t.topic) + '">' +
              '<span class="t-name">' + esc(t.topic) + "</span>" +
              '<span class="t-num">' + t.done + "/" + t.total + " solved</span>" +
              '<span class="bar"><i class="' + (w === 100 ? "easy" : "medium") + '" style="width:' + w + '%"></i></span></a>';
          }).join("") +
          "</div></div>" +
        '<div class="card pad" style="grid-column: span 5">' +
          '<h3 class="sec-h">Last 14 days</h3>' + heatHtml() +
          '<h3 class="sec-h" style="margin-top:18px">Recent solves</h3>' +
          '<div id="feed" class="feed"><div class="muted">Loading…</div></div>' +
        "</div>" +
      "</div>";

    // topic cells jump to a filtered list
    Array.prototype.forEach.call(view.querySelectorAll(".topic-cell"), function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        filters.topic = a.getAttribute("data-topic");
        filters.status = "all";
        location.hash = "#/problems";
      });
    });

    var localFeed = Object.keys(Store.state.solved).map(function (slug) {
      var s = Store.state.solved[slug];
      var pr = BY_SLUG[slug];
      return { slug: slug, difficulty: pr ? pr.difficulty : "easy", ts: s.ts, local: true };
    }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 8);

    function paintFeed(rows) {
      var host = document.getElementById("feed");
      if (!host) return;
      if (!rows.length) {
        host.innerHTML = '<div class="muted">No solves yet. Pick a problem and submit a solution.</div>';
        return;
      }
      host.innerHTML = rows.slice(0, 8).map(function (r) {
        var pr = BY_SLUG[r.slug];
        var title = pr ? pr.title : r.slug;
        return '<div class="feed-row"><span class="dot"></span>' +
          (pr ? '<a href="#/problems/' + esc(r.slug) + '">' + esc(title) + "</a>" : esc(title)) +
          '<span class="chip">' + esc(r.difficulty || "") + "</span>" +
          '<span class="t">' + timeAgo(Number(r.ts) || Date.now()) + "</span></div>";
      }).join("");
      if (rows.length === 0) host.innerHTML = '<div class="muted">Nothing yet.</div>';
    }

    paintFeed(localFeed);

    Store.feed.recent().then(function (rows) {
      if (!rows.length) return;
      var norm = rows.map(function (r) {
        return { slug: r.slug, difficulty: r.difficulty, ts: Number(r.ts) || Date.now(), remote: true };
      }).sort(function (a, b) { return b.ts - a.ts; });
      paintFeed(norm.length ? norm : localFeed);
    });
  }

  function heatHtml() {
    var days = Store.lastDays(14), max = 1;
    var counts = days.map(function (d) { return Store.state.days[d] || 0; });
    counts.forEach(function (c) { if (c > max) max = c; });
    var bars = counts.map(function (c) {
      var h = c ? 14 + Math.round((c / max) * 38) : 4;
      return '<i class="' + (c ? "on" : "") + '" style="height:' + h + 'px" title="' + c + ' solved"></i>';
    }).join("");
    return '<div class="heat">' + bars + "</div>" +
      '<div class="heat-lbl"><span>2 weeks ago</span><span>today</span></div>';
  }

  /* ---------------- study sheet ---------------- */
  function renderSheet() {
    setNav("sheet");
    document.title = "Sheet — A→Z DSA";
    view.className = "view";

    var groups = TOPICS.map(function (t) {
      return {
        topic: t,
        list: ALL.filter(function (p) { return p.topics[0] === t; })
      };
    }).filter(function (g) { return g.list.length && g.topic !== undefined; });

    // problems whose first topic did not create a group still need a home
    var placed = {};
    groups.forEach(function (g) { g.list.forEach(function (p) { placed[p.slug] = true; }); });
    var loose = ALL.filter(function (p) { return !placed[p.slug]; });

    view.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Study sheet</h1>' +
      '<p class="page-sub">One card per topic, in the order your notebook covers them. Work top to bottom.</p></div></div>' +
      '<div class="sheet-grid">' +
      groups.map(function (g) {
        var done = g.list.filter(function (p) { return Store.isSolved(p.slug); }).length;
        var w = Math.round((done / g.list.length) * 100);
        return '<div class="card sheet-card"><h3>' + esc(g.topic) + "</h3>" +
          '<div class="p-sub">' + g.list.length + " problems · " + done + " solved</div>" +
          '<div class="sheet-list">' + g.list.map(sheetItem).join("") + "</div>" +
          '<div class="prog"><span class="bar"><i class="' + (w === 100 ? "easy" : "medium") + '" style="width:' + w + '%"></i></span>' +
          '<span class="muted">' + w + "%</span></div></div>";
      }).join("") +
      (loose.length ? '<div class="card sheet-card"><h3>Mixed</h3><div class="p-sub">' + loose.length +
        ' problems</div><div class="sheet-list">' + loose.map(sheetItem).join("") + "</div></div>" : "") +
      "</div>";
  }

  function sheetItem(p) {
    var done = Store.isSolved(p.slug);
    return '<a class="sheet-item' + (done ? " done" : "") + '" href="#/problems/' + p.slug + '">' +
      '<span class="s-dot">' + (done ? "✓" : "") + "</span>" +
      '<span class="s-title">' + esc(p.title) + "</span>" +
      '<span class="s-diff ' + p.difficulty + '">' + p.difficulty + "</span></a>";
  }

  /* ---------------- router ---------------- */
  function route() {
    editor = null;
    session = null;
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/").filter(Boolean);
    window.scrollTo(0, 0);

    if (parts[0] === "problems" && parts[1]) renderSolve(parts[1]);
    else if (parts[0] === "dashboard") renderDashboard();
    else if (parts[0] === "sheet") renderSheet();
    else renderProblems();
  }

  /* keyboard shortcuts */
  document.addEventListener("keydown", function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "").toUpperCase());
    var mod = e.ctrlKey || e.metaKey;

    if (mod && e.key === "Enter" && session && session.execute) {
      e.preventDefault();
      session.execute(e.shiftKey ? "submit" : "run");
      return;
    }
    if (!typing && e.key === "/" && location.hash.indexOf("#/problems/") !== 0) {
      e.preventDefault();
      var q = document.getElementById("q");
      if (q) q.focus();
    }
  });

  /* theme button */
  var themeBtn = document.getElementById("themeBtn");
  applyTheme(Store.theme());
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.classList.contains("theme-dark") ? "light" : "dark");
    if (session && editor) setTimeout(function () { editor.render(); }, 10);
  });

  /* progress saved in the hosted database (sandboxed pages cannot use localStorage) */
  function syncCloud() {
    if (!Store.feed.ok()) return;
    Store.feed.recent().then(function (rows) {
      var changed = false;
      rows.forEach(function (r) {
        if (!r || String(r.device || "") !== Store.device) return;
        if (r.slug && Store.mergeSolved(r.slug, r.ts)) changed = true;
      });
      if (!changed) return;
      paintShell();
      if (location.hash.indexOf("#/problems/") !== 0) route();
    });
  }

  window.addEventListener("hashchange", route);
  paintShell();
  route();
  syncCloud();
})();
