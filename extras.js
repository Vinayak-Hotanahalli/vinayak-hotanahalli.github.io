(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.SITE;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const CAT = { de: "Data Eng", genai: "GenAI", cv: "Vision", analytics: "Analytics", research: "Research" };

  /* ================= career database ================= */
  const DB = {
    projects: D.projects.map(p => ({
      name: p.name, year: +p.year, category: CAT[p.cats[0]], stack: p.stack.join(", "),
      metric: p.metrics[0][0] + " " + p.metrics[0][1], status: p.status || "shipped", headline: p.headline
    })),
    experience: [
      { company: "Volvo Group", role: "Data Engineer Trainee", start: "2026-03", end_date: "present", city: "Bengaluru", type: "full-time" },
      { company: "DocketRun Tech", role: "ML Engineer Intern", start: "2025-01", end_date: "2025-05", city: "Hubli", type: "internship" }
    ],
    skills: D.tools.map(t => ({ skill: t[0], layer: t[3], used_for: t[4] })),
    education: [
      { level: "B.E. ECE", school: "KLS Gogte Institute of Technology", years: "2021-2025", score: "8.39 CGPA" },
      { level: "PUC", school: "KSSS Science PU College, Hubli", years: "2021", score: "91.5%" },
      { level: "SSLC", school: "Ramakrishna School, Sagara", years: "2019", score: "85.12%" }
    ],
    certifications: [
      { name: "Azure Synapse Analytics", issuer: "Udemy" },
      { name: "Deep Learning (PyTorch & TensorFlow)", issuer: "NVIDIA" },
      { name: "AI Engineering Professional", issuer: "IBM" },
      { name: "RPA Developer", issuer: "UiPath" },
      { name: "System Design with Verilog", issuer: "NPTEL" }
    ],
    achievements: [
      { title: "IEEE NKCon 2024 paper", detail: "EEG drowsiness detection, 92% accuracy" },
      { title: "Avalanche 2024 hackathon", detail: "#1 of 20+ teams, AI/ML track" },
      { title: "First Class with Distinction", detail: "B.E. ECE, CGPA 8.39" }
    ]
  };

  /* ================= tiny SQL engine ================= */
  const KW = new Set(["SELECT", "FROM", "WHERE", "AND", "OR", "ORDER", "BY", "ASC", "DESC", "LIMIT", "GROUP", "AS", "LIKE", "COUNT", "NOT"]);
  function tokenize(src) {
    const re = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-z_][\w]*)|(<=|>=|<>|!=|=|<|>|\*|,|\(|\)))/y;
    const out = []; let m; re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      if (/^\s*$/.test(src.slice(re.lastIndex))) break;
      const at = re.lastIndex;
      m = re.exec(src);
      if (!m) throw new Error(`I couldn't read this near "${src.slice(at, at + 12).trim()}".`);
      if (m[1] !== undefined) out.push({ t: "num", v: +m[1] });
      else if (m[2] !== undefined) out.push({ t: "str", v: m[2].replace(/''/g, "'") });
      else if (m[3] !== undefined) out.push(KW.has(m[3].toUpperCase()) ? { t: "kw", v: m[3].toUpperCase() } : { t: "id", v: m[3] });
      else out.push({ t: "op", v: m[4] });
    }
    return out;
  }
  function parse(toks) {
    let i = 0;
    const peek = () => toks[i], next = () => toks[i++];
    const isKw = v => peek() && peek().t === "kw" && peek().v === v;
    const need = (t, v) => { const k = next(); if (!k || k.t !== t || (v && k.v !== v)) throw new Error(`Expected ${v || t}${k ? ` but found "${k.v}"` : " at the end"}.`); return k; };
    need("kw", "SELECT");
    const cols = [];
    do {
      if (peek() && peek().t === "op" && peek().v === "*") { next(); cols.push({ star: true }); }
      else if (isKw("COUNT")) { next(); need("op", "("); need("op", "*"); need("op", ")"); cols.push({ count: true, as: "count" }); }
      else cols.push({ col: need("id").v });
      if (isKw("AS")) { next(); cols[cols.length - 1].as = need("id").v; }
    } while (peek() && peek().t === "op" && peek().v === "," && next());
    need("kw", "FROM");
    const table = need("id").v.toLowerCase();
    let where = null, group = null, order = null, limit = null;
    const cond = () => {
      const col = need("id").v; let op;
      if (isKw("NOT")) { next(); need("kw", "LIKE"); op = "NOT LIKE"; }
      else if (isKw("LIKE")) { next(); op = "LIKE"; }
      else op = need("op").v;
      if (!["=", "!=", "<>", "<", ">", "<=", ">=", "LIKE", "NOT LIKE"].includes(op)) throw new Error(`Unknown operator "${op}".`);
      const v = next(); if (!v || (v.t !== "num" && v.t !== "str")) throw new Error("Compare against a number or a 'quoted string'.");
      return { col, op, val: v.v };
    };
    if (isKw("WHERE")) {
      next(); where = [[cond()]];
      while (isKw("AND") || isKw("OR")) { const k = next().v; if (k === "AND") where[where.length - 1].push(cond()); else where.push([cond()]); }
    }
    if (isKw("GROUP")) { next(); need("kw", "BY"); group = need("id").v; }
    if (isKw("ORDER")) { next(); need("kw", "BY"); order = { col: (isKw("COUNT") ? (next(), need("op", "("), need("op", "*"), need("op", ")"), "count") : need("id").v), desc: false }; if (isKw("DESC")) { next(); order.desc = true; } else if (isKw("ASC")) next(); }
    if (isKw("LIMIT")) { next(); limit = need("num").v; }
    if (peek()) throw new Error(`Unexpected "${peek().v}". Supported: SELECT … FROM … WHERE … GROUP BY … ORDER BY … LIMIT.`);
    return { cols, table, where, group, order, limit };
  }
  const key = (row, c) => { const k = Object.keys(row).find(k2 => k2.toLowerCase() === c.toLowerCase()); if (k === undefined) throw new Error(`Column "${c}" doesn't exist. Try: ${Object.keys(row).join(", ")}.`); return k; };
  const cmp = (a, b) => (typeof a === "number" && typeof b === "number") ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
  function test(row, c) {
    const v = row[key(row, c.col)];
    if (c.op === "LIKE" || c.op === "NOT LIKE") {
      const re = new RegExp("^" + String(c.val).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
      return re.test(String(v)) === (c.op === "LIKE");
    }
    const d = cmp(v, c.val);
    return { "=": d === 0, "!=": d !== 0, "<>": d !== 0, "<": d < 0, ">": d > 0, "<=": d <= 0, ">=": d >= 0 }[c.op];
  }
  function run(src) {
    const t0 = performance.now(), plan = [];
    const q = parse(tokenize(src.trim().replace(/;\s*$/, "")));
    const base = DB[q.table];
    if (!base) {
      if (/offer|job|hire/.test(q.table)) throw Object.assign(new Error(`Table "${q.table}" is empty. You could be the first row: vinayakhotanahalli72@gmail.com`), { hire: true });
      throw new Error(`Table "${q.table}" not found. Try: ${Object.keys(DB).join(", ")}.`);
    }
    let rows = base.slice();
    plan.push(["SCAN", `${q.table} · ${rows.length} rows`]);
    if (q.where) { rows = rows.filter(r => q.where.some(g => g.every(c => test(r, c)))); plan.push(["FILTER", `${rows.length} rows`]); }
    const hasCount = q.cols.some(c => c.count);
    if (q.group) {
      const g = new Map(), k = key(base[0], q.group);
      rows.forEach(r => g.set(r[k], (g.get(r[k]) || 0) + 1));
      const cAs = (q.cols.find(c => c.count) || {}).as || "count";
      rows = [...g].map(([v, n]) => ({ [k]: v, [cAs]: n }));
      plan.push(["AGGREGATE", `${rows.length} groups`]);
    } else if (hasCount) {
      rows = [{ [(q.cols.find(c => c.count)).as]: rows.length }]; plan.push(["AGGREGATE", "count"]);
    }
    if (q.order && rows.length) { const k = key(rows[0], q.order.col); rows.sort((a, b) => cmp(a[k], b[k]) * (q.order.desc ? -1 : 1)); plan.push(["SORT", `${q.order.col} ${q.order.desc ? "desc" : "asc"}`]); }
    if (q.limit != null) { rows = rows.slice(0, q.limit); plan.push(["LIMIT", String(q.limit)]); }
    let out = rows;
    if (!q.cols.some(c => c.star) && rows.length) {
      out = rows.map(r => { const o = {}; q.cols.forEach(c => { if (c.count) o[c.as] = r[c.as] ?? r.count; else o[c.as || c.col] = r[key(r, c.col)]; }); return o; });
      plan.push(["PROJECT", q.cols.map(c => c.as || c.col || "count").join(", ")]);
    }
    return { rows: out, plan, ms: performance.now() - t0 };
  }
  window.VH_SQL = run;

  /* ================= SQL console UI ================= */
  const box = $(".sqlbox");
  if (box) {
    const ta = $("textarea", box), hl = $(".sqlhl code", box), planEl = $(".plan", box), res = $(".result", box);
    const EX = [
      ["Latest projects", "SELECT name, year, metric\nFROM projects\nORDER BY year DESC\nLIMIT 5;"],
      ["Projects by type", "SELECT category, COUNT(*) AS projects\nFROM projects\nGROUP BY category\nORDER BY projects DESC;"],
      ["Where I've worked", "SELECT company, role, start, end_date\nFROM experience;"],
      ["Built with FastAPI", "SELECT name, headline\nFROM projects\nWHERE stack LIKE '%FastAPI%';"],
      ["My serving layer", "SELECT skill, used_for\nFROM skills\nWHERE layer = 'Serve';"],
      ["Proof", "SELECT title, detail\nFROM achievements;"],
      ["Open roles?", "SELECT *\nFROM offers\nWHERE candidate = 'Vinayak';"]
    ];
    $(".chips", box).innerHTML = EX.map((e, i) => `<button class="pill chip" type="button" data-i="${i}">${esc(e[0])}</button>`).join("");
    $(".tables", box).innerHTML = Object.entries(DB).map(([t, rows]) => `<details${t === "projects" ? " open" : ""}><summary><b>${t}</b><span>${rows.length}</span></summary><ul>${Object.keys(rows[0]).map(c => `<li><button type="button" data-ins="${c}">${c}</button></li>`).join("")}</ul></details>`).join("");
    const paint = () => {
      hl.innerHTML = esc(ta.value)
        .replace(/('(?:[^'<]|'')*')/g, '<span class="s">$1</span>')
        .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|ORDER|GROUP|BY|ASC|DESC|LIMIT|AS|LIKE|COUNT)\b/gi, '<span class="k">$1</span>')
        .replace(/\b(\d+)\b(?![^<]*>)/g, '<span class="n">$1</span>') + "\n";
    };
    const sync = () => { hl.parentElement.scrollTop = ta.scrollTop; hl.parentElement.scrollLeft = ta.scrollLeft; };
    function render(r) {
      planEl.innerHTML = r.plan.map((p, i) => `<span class="op" style="--d:${i * 70}ms"><b>${p[0]}</b>${esc(p[1])}</span>`).join('<i aria-hidden="true"></i>') + `<span class="ms">${r.ms < 1 ? r.ms.toFixed(2) : r.ms.toFixed(1)} ms · ${r.rows.length} row${r.rows.length === 1 ? "" : "s"}</span>`;
      if (!r.rows.length) { res.innerHTML = `<p class="empty">0 rows. Loosen the WHERE?</p>`; return; }
      const cols = Object.keys(r.rows[0]);
      res.innerHTML = `<table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.map((row, i) => `<tr style="--d:${Math.min(i, 12) * 45}ms">${cols.map(c => `<td${typeof row[c] === "number" ? ' class="num"' : ""}>${esc(row[c])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
    function exec() {
      try { render(run(ta.value)); box.classList.remove("err"); }
      catch (e) {
        box.classList.add("err");
        planEl.innerHTML = `<span class="op bad"><b>${e.hire ? "EMPTY" : "ERROR"}</b>${esc(e.message)}</span>`;
        res.innerHTML = e.hire ? `<p class="empty hire">No offers yet. <a href="https://mail.google.com/mail/?view=cm&fs=1&to=vinayakhotanahalli72@gmail.com&su=Let's%20talk%20about%20a%20role" target="_blank" rel="noopener">INSERT INTO offers ↗</a></p>` : "";
      }
      const b = $(".run", box); b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse");
    }
    ta.addEventListener("input", paint); ta.addEventListener("scroll", sync);
    ta.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); exec(); }
      if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); paint(); }
      e.stopPropagation();
    });
    $(".run", box).addEventListener("click", exec);
    $(".chips", box).addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", box).forEach(c => c.classList.toggle("on", c === b));
      typeInto(EX[+b.dataset.i][1]);
    });
    $(".tables", box).addEventListener("click", e => {
      const b = e.target.closest("[data-ins]"); if (!b) return;
      ta.focus(); ta.setRangeText(b.dataset.ins, ta.selectionStart, ta.selectionEnd, "end"); paint();
    });
    let typing = 0;
    function typeInto(q) {
      clearInterval(typing);
      if (RM) { ta.value = q; paint(); exec(); return; }
      let i = 0; ta.value = "";
      typing = setInterval(() => { i += 3; ta.value = q.slice(0, i); paint(); if (i >= q.length) { clearInterval(typing); exec(); } }, 16);
    }
    paint();
    let ran = false;
    new IntersectionObserver(es => { if (es[0].isIntersecting && !ran) { ran = true; exec(); } }, { threshold: .3 }).observe(box);
  }

  /* ================= section-aware page colour ================= */
  const secs = $$("[data-bg]");
  const heroEl = $(".hero");
  let bgNow = "";
  const setBg = () => {
    let c = "#fbfbfa";
    const mid = innerHeight * .5;
    if (heroEl.getBoundingClientRect().bottom < mid) secs.forEach(s => { if (s.getBoundingClientRect().top < mid) c = s.dataset.bg; });
    if (c !== bgNow) { bgNow = c; document.body.style.backgroundColor = c; }
  };
  addEventListener("scroll", setBg, { passive: true }); setBg();

  /* ================= footer wordmark ================= */
  const wm = $(".wordmark");
  if (wm) {
    const word = $(".wm-word", wm);
    word.innerHTML = [..."Vinayak"].map((c, k) => `<i style="--k:${k};--hr:${k % 2 ? 5 : -5}deg">${c}</i>`).join("");
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { wm.classList.add("in"); o.disconnect(); } }, { threshold: .35 }).observe(wm);
    $(".wm-specs", wm).addEventListener("click", ev => { const s = ev.currentTarget; s.classList.remove("hop"); void s.getBoundingClientRect(); s.classList.add("hop"); });
    $(".wm-specs", wm).style.pointerEvents = "auto";
  }

  /* ================= live rows counter ================= */
  const lr = $("#liveRows");
  if (lr) {
    const t0 = performance.now(), rate = 1.1e6 / 86400;
    setInterval(() => { lr.textContent = Math.floor((performance.now() - t0) / 1000 * rate).toLocaleString("en-US"); }, 250);
  }
})();

/* ================= fit check + recruiter view ================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const D = window.SITE;
  // skill -> [regex for JD, evidence]
  const SK = [
    ["Azure Data Factory", /\b(azure data factory|adf)\b/i, "Volvo: orchestrating ETL/ELT pipelines"],
    ["Azure Synapse", /\bsynapse\b/i, "Volvo: Spark pools, notebooks & SQL"],
    ["ADLS Gen2 / Data Lake", /\b(adls|data ?lake|lakehouse|delta lake)\b/i, "Volvo: bronze → silver → gold layers"],
    ["Microsoft Azure", /\bazure\b/i, "Volvo: ADF, Synapse, ADLS, Logic Apps"],
    ["PySpark / Spark", /\b(py)?spark\b/i, "Volvo: distributed transforms & tuning"],
    ["SQL / T-SQL", /\b(sql|t-sql|tsql)\b/i, "Volvo: warehouse loads, query tuning"],
    ["Python", /\bpython\b/i, "Every project + both roles"],
    ["ETL / ELT", /\b(etl|elt|data pipelines?|pipelines?)\b/i, "Volvo: enterprise ETL/ELT"],
    ["Data warehousing & modeling", /\b(data warehous\w*|dimensional|star schema|data model\w*|scd)\b/i, "Synapse SQL, star schemas, SCD2"],
    ["Data quality & validation", /\b(data quality|validation|reconciliation|great expectations)\b/i, "Source = target checks, DQ rules"],
    ["Data lineage & documentation", /\b(lineage|documentation|data governance|metadata)\b/i, "Volvo: lineage & specs documented"],
    ["Power BI", /\bpower ?bi\b/i, "Volvo: reporting with stakeholders"],
    ["Logic Apps / alerting", /\b(logic apps?|alert\w*|monitoring|observability)\b/i, "Volvo: failure-email alerts"],
    ["Cost & performance tuning", /\b(cost|performance|optimi[sz]\w*|tuning)\b/i, "Spark pool, executors, partitions"],
    ["Git / CI/CD", /\b(git|github|ci\/?cd|devops|version control)\b/i, "Code reviews, versioned pipelines"],
    ["Docker", /\b(docker|container\w*)\b/i, "DocketRun: model serving"],
    ["FastAPI / REST APIs", /\b(fastapi|rest(ful)? api|apis?)\b/i, "Store Intelligence, recommender"],
    ["Streaming / real-time", /\b(stream\w*|real[- ]time|kafka|event hubs?)\b/i, "DocketRun: 18k frames/hr, <100 ms"],
    ["Machine learning", /\b(machine learning|ml|scikit|model\w*)\b/i, "IEEE paper, 5 ML projects"],
    ["Deep learning", /\b(deep learning|pytorch|tensorflow|cnn|neural)\b/i, "Glass Box CNN, DozeGuard"],
    ["Computer vision", /\b(computer vision|opencv|yolo\w*|object detection)\b/i, "DocketRun, Store Intelligence"],
    ["GenAI / LLMs", /\b(gen ?ai|llms?|large language|langchain|rag|prompt\w*)\b/i, "Scoped Ask, Imagine3D, Review Radar"],
    ["Vector search", /\b(vector|faiss|embedding\w*|semantic search)\b/i, "Hiring Test Recommender"],
    ["Pandas / NumPy", /\b(pandas|numpy)\b/i, "Customer Atlas, agents"],
    ["Bash / Linux", /\b(bash|shell|linux)\b/i, "Daily tooling"],
    ["Agile & stakeholders", /\b(agile|scrum|stakeholder\w*|cross[- ]functional|collaborat\w*)\b/i, "Global teams at Volvo"]
  ];
  // things I won't claim
  const GAPS = [
    ["Databricks", /\bdatabricks\b/i], ["Snowflake", /\bsnowflake\b/i], ["dbt", /\bdbt\b/i], ["Airflow", /\bairflow\b/i],
    ["AWS", /\b(aws|amazon web services|redshift|glue|s3)\b/i], ["GCP / BigQuery", /\b(gcp|bigquery|google cloud)\b/i],
    ["Kafka", /\bkafka\b/i], ["Scala / Java", /\b(scala|java)\b/i], ["Terraform / IaC", /\b(terraform|bicep|iac|infrastructure as code)\b/i],
    ["Kubernetes", /\b(kubernetes|k8s|aks)\b/i], ["NoSQL", /\b(nosql|mongodb|cosmos ?db|cassandra)\b/i], ["Tableau", /\btableau\b/i]
  ];
  const SAMPLE = `Data Engineer – Azure
We are looking for a Data Engineer to design and build scalable ETL/ELT pipelines on Azure (Azure Data Factory, Synapse Analytics, ADLS Gen2).
You will write PySpark and advanced SQL, model data for the warehouse, implement data quality and validation checks, and document lineage.
Nice to have: Power BI, CI/CD with Git, Databricks, Airflow, cost and performance optimization, experience working with cross-functional stakeholders in an Agile team.`;
  const jd = $("#jd"), out = $(".fit-out");
  if (!jd) return;
  function check() {
    const text = jd.value.trim();
    if (text.length < 20) { out.innerHTML = `<div class="fit-idle"><b>?</b><span>Paste a bit more of the job description<br>(at least a sentence or two).</span></div>`; return; }
    const hit = SK.filter(s => s[1].test(text)), gap = GAPS.filter(g => g[1].test(text));
    const total = hit.length + gap.length || 1, score = Math.round(hit.length / total * 100);
    const verdict = score >= 80 ? "Strong fit. Let's talk." : score >= 60 ? "Good fit, quick learner on the rest." : score >= 40 ? "Partial fit, the core overlaps." : "Different stack, transferable fundamentals.";
    out.innerHTML = `
      <div class="fit-score"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" style="--v:${score / 100}"/></svg><div><b><span data-to="${score}">0</span>%</b><small>match</small></div></div>
      <p class="fit-verdict">${verdict}</p>
      <div class="fit-list">${hit.map((s, i) => `<div class="fm" style="--d:${i * 50}ms"><i>✓</i><b>${esc(s[0])}</b><span>${esc(s[2])}</span></div>`).join("") || "<p class='fit-none'>No direct matches found.</p>"}</div>
      ${gap.length ? `<div class="fit-gaps"><h4>Honest gaps <small>(not shipped yet, happy to learn)</small></h4>${gap.map(g => `<span>${esc(g[0])}</span>`).join("")}</div>` : ""}
      <a class="pill fit-mail" href="https://mail.google.com/mail/?view=cm&fs=1&to=vinayakhotanahalli72@gmail.com&su=${encodeURIComponent(`Role match: ${score}%`)}&body=${encodeURIComponent("Hi Vinayak,\n\nYour fit check showed a " + score + "% match for our role:\n\n" + text.slice(0, 900))}" target="_blank" rel="noopener">Send this role to me ✉</a>`;
    requestAnimationFrame(() => out.classList.add("done"));
    const n = $("[data-to]", out), t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3); n.textContent = Math.round(score * e); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  $("#jdRun").addEventListener("click", () => { out.classList.remove("done"); check(); });
  $("#jdSample").addEventListener("click", () => {
    let i = 0; jd.value = ""; out.classList.remove("done");
    const t = setInterval(() => { i += 9; jd.value = SAMPLE.slice(0, i); jd.scrollTop = jd.scrollHeight; if (i >= SAMPLE.length) { clearInterval(t); check(); } }, 12);
  });
  jd.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") check(); e.stopPropagation(); });
})();

(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const rec = $("#rec"), btn = $("#recBtn");
  if (!rec) return;
  let ghDone = false, last = null;
  const open = () => {
    last = document.activeElement; rec.hidden = false; document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => { rec.classList.add("open"); $(".rec-x").focus(); });
    if (!ghDone) { ghDone = true; loadGH(); }
  };
  const close = () => { rec.classList.remove("open"); document.documentElement.style.overflow = ""; setTimeout(() => (rec.hidden = true), 300); last && last.focus(); };
  btn.addEventListener("click", open);
  $(".rec-x").addEventListener("click", close);
  rec.addEventListener("click", e => { if (e.target === rec) close(); });
  document.addEventListener("keydown", e => { if (!rec.hidden && e.key === "Escape") close(); });
  $("#recPrint").addEventListener("click", () => { document.body.classList.add("printing"); window.print(); setTimeout(() => document.body.classList.remove("printing"), 500); });
  async function loadGH() {
    const el = $("#gh"), U = "Vinayak-Hotanahalli";
    try {
      const [u, r] = await Promise.all([fetch(`https://api.github.com/users/${U}`).then(x => { if (!x.ok) throw 0; return x.json(); }), fetch(`https://api.github.com/users/${U}/repos?per_page=100&sort=pushed`).then(x => { if (!x.ok) throw 0; return x.json(); })]);
      const own = r.filter(x => !x.fork), langs = {}; own.forEach(x => { if (x.language) langs[x.language] = (langs[x.language] || 0) + 1; });
      const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const latest = own.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      el.innerHTML = `<div class="gh-row"><div><b>${own.length}</b><span>original repos</span></div><div><b>${Object.keys(langs).length}</b><span>languages</span></div><div><b>${own.reduce((n, x) => n + x.stargazers_count, 0)}</b><span>stars</span></div></div>
        <div class="gh-langs">${top.map(([l, n]) => `<span>${l} <em>${n}</em></span>`).join("")}</div>
        ${latest ? `<a class="gh-link" href="${latest.html_url}" target="_blank" rel="noopener">Newest: ${latest.name} &#8599;</a>` : ""}`;
    } catch (e) {
      el.innerHTML = `<div class="gh-row"><div><b>11</b><span>public repos</span></div><div><b>10</b><span>projects here</span></div></div><a class="gh-link" href="https://github.com/${U}" target="_blank" rel="noopener">github.com/${U} &#8599;</a>`;
    }
  }
})();
