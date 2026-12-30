const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- storage that never throws ---------- */
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  },
};

/* ---------- theme ---------- */
$("#theme").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

/* ---------- progress ---------- */
const saved = store.get("done", []);
const done = new Set(Array.isArray(saved) ? saved : []);
function paintProgress() {
  for (const el of $$(".station[data-slug], .stops li[data-slug]")) {
    const is = done.has(el.dataset.slug);
    el.classList.toggle("is-done", is);
    if (el.matches("li")) $("a", el).setAttribute("aria-description", is ? "Done" : "");
  }
  const resume = $("#resume");
  if (resume && done.size) {
    const all = $$(".line-grid li[data-slug]");
    const count = all.filter((li) => done.has(li.dataset.slug)).length;
    const next = all.find((li) => !done.has(li.dataset.slug));
    $("#progress").textContent = `${count} of ${all.length} lessons done.`;
    resume.textContent = next ? `Continue at ${$("b", next).textContent}` : "Start again at A1";
    if (next) resume.href = $("a", next).getAttribute("href");
  }
}
paintProgress();

const article = $("article[data-slug]");
if (article) {
  const slug = article.dataset.slug;
  const toggle = $(".toggle-done");
  const paint = () => {
    toggle.textContent = done.has(slug) ? "Mark as not done" : "Mark as done";
    paintProgress();
  };
  const save = () => { store.set("done", [...done]); paint(); };
  toggle.addEventListener("click", () => { done.has(slug) ? done.delete(slug) : done.add(slug); save(); });
  $(".done-next").addEventListener("click", () => { done.add(slug); save(); });
  paint();
  if (innerWidth < 1080) $("aside details").open = false;
}

/* ---------- trace player ---------- */
for (const fig of $$(".trace")) {
  const steps = JSON.parse($("script", fig).textContent);
  const svg = $("svg", fig);
  const canvas = $(".trace-canvas", fig);
  const panel = document.createElement("div");
  panel.className = "trace-panel";
  panel.innerHTML = `<div class="trace-say"><p aria-live="polite"></p><div class="trace-controls"><button type="button" class="prev">Back</button><button type="button" class="button next">Next step</button><button type="button" class="play">Play</button><span class="count"></span></div></div><div class="trace-state"><h3>State</h3><dl></dl></div>`;
  $(".trace-steps", fig).replaceWith(panel);

  const keys = [...new Set(steps.flatMap((s) => Object.keys(s.state)))];
  const stateAt = (i) => Object.assign({}, ...steps.slice(0, i + 1).map((s) => s.state));
  const list = $("dl", panel);
  const cells = Object.fromEntries(keys.map((k) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = k;
    row.append(dt, dd);
    list.append(row);
    return [k, { row, dd }];
  }));
  const say = $("p", panel);
  const [prev, next, play] = [".prev", ".next", ".play"].map((s) => $(s, panel));
  let at = 0;
  let playing = 0;
  let run = 0;

  function sendTokens(paths) {
    const id = ++run;
    $$(".token", svg).forEach((t) => t.remove());
    if (calm.matches || !paths.length) return;
    const tokens = paths.map((p) => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", 7);
      c.setAttribute("class", "token");
      c.setAttribute("transform", "translate(-99 -999)");
      svg.append(c);
      return { c, p, len: p.getTotalLength() };
    });
    const begin = performance.now();
    (function frame(now) {
      if (id !== run) return;
      const t = Math.min(1, Math.max(0, (now - begin) / 750));
      const ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      for (const { c, p, len } of tokens) {
        const pt = p.getPointAtLength(len * ease);
        c.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      }
      if (t < 1) requestAnimationFrame(frame);
      else tokens.forEach(({ c }) => c.remove());
    })(begin);
  }

  function show(i, animate = true) {
    at = i;
    const { focus, say: text } = steps[i];
    const lit = new Set(focus.flatMap((f) => (f.includes(">") ? [f, f.split(">")[1]] : [f])));
    for (const el of $$("[data-id]", svg)) el.classList.toggle("on", lit.has(el.dataset.id));
    say.textContent = text;
    const now = stateAt(i);
    const before = i ? stateAt(i - 1) : {};
    for (const k of keys) {
      cells[k].dd.textContent = now[k] ?? "–";
      cells[k].row.classList.toggle("changed", now[k] !== before[k]);
      cells[k].row.classList.toggle("empty", now[k] === undefined);
    }
    $(".count", panel).textContent = `${i + 1} of ${steps.length}`;
    prev.disabled = i === 0;
    next.textContent = i === steps.length - 1 ? "Start over" : "Next step";
    const target = $(`.node[data-id="${focus[0].split(">").pop()}"]`, svg);
    if (canvas.scrollWidth > canvas.clientWidth && animate) {
      const box = target.getBoundingClientRect();
      const frame = canvas.getBoundingClientRect();
      canvas.scrollBy({ left: box.left + box.width / 2 - frame.left - frame.width / 2, behavior: calm.matches ? "auto" : "smooth" });
    }
    sendTokens(animate ? $$(".edge.on path", svg) : []);
  }
  function stop() {
    clearInterval(playing);
    playing = 0;
    play.textContent = "Play";
  }
  prev.addEventListener("click", () => { stop(); show(at - 1); });
  next.addEventListener("click", () => { stop(); show((at + 1) % steps.length); });
  play.addEventListener("click", () => {
    if (playing) return stop();
    play.textContent = "Pause";
    show(at === steps.length - 1 ? 0 : at + 1);
    playing = setInterval(() => (at === steps.length - 1 ? stop() : show(at + 1)), 3400);
  });
  show(0, false);
}

/* ---------- quiz ---------- */
for (const q of $$(".quiz fieldset")) {
  const options = $$(".option", q);
  const why = $(".why", q);
  why.setAttribute("role", "status");
  options.forEach((btn, i) =>
    btn.addEventListener("click", () => {
      const right = i === Number(q.dataset.answer);
      btn.classList.add(right ? "right" : "wrong");
      why.hidden = false;
      if (right) {
        options.forEach((o) => (o.disabled = true));
        why.dataset.text ??= why.textContent;
        why.textContent = `Correct. ${why.dataset.text}`;
      } else {
        btn.disabled = true;
        why.dataset.text ??= why.textContent;
        why.textContent = "Not that one. Try another.";
      }
    }),
  );
}

/* ---------- copy buttons ---------- */
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".copy");
  if (!btn) return;
  try {
    await navigator.clipboard.writeText($("code", btn.closest(".code")).textContent);
    btn.textContent = "Copied";
  } catch {
    btn.textContent = "Select and copy";
  }
  setTimeout(() => (btn.textContent = "Copy"), 1800);
});

/* ---------- search ---------- */
const dialog = $("#search");
const input = $("input", dialog);
const results = $("ul", dialog);
let index;
async function openSearch() {
  if (dialog.open) return;
  dialog.showModal();
  input.select();
  try {
    index ??= await (await fetch("/search.json")).json();
    render();
  } catch {
    results.innerHTML = "<li class='none'>Search couldn't load. Check your connection and reopen it.</li>";
  }
}
function render() {
  if (!index) return;
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const score = (it) => {
    let total = 0;
    for (const w of words) {
      const s = (it.t.toLowerCase().includes(w) ? 6 : 0) + (it.s.toLowerCase().includes(w) ? 3 : 0) + (it.k.includes(w) ? 1 : 0);
      if (!s) return 0;
      total += s;
    }
    return total;
  };
  const hits = words.length
    ? index.map((it) => [score(it), it]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, it]) => it)
    : index.slice(0, 6);
  results.replaceChildren(
    ...hits.map((it) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      const tag = document.createElement("span");
      const text = document.createElement("span");
      const b = document.createElement("b");
      const small = document.createElement("small");
      a.href = it.u;
      tag.className = it.c ? `badge line-${it.l}` : "badge term";
      tag.textContent = it.c || "Term";
      b.textContent = it.t;
      small.textContent = it.s;
      text.append(b, small);
      a.append(tag, text);
      a.addEventListener("click", () => dialog.close());
      li.append(a);
      return li;
    }),
  );
  if (!hits.length) {
    const li = document.createElement("li");
    li.className = "none";
    li.textContent = "Nothing found. Try a single word, such as memory or tools.";
    results.append(li);
  }
}
$("#search-open").addEventListener("click", openSearch);
input.addEventListener("input", render);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("a", results)?.click();
  }
});
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
    e.preventDefault();
    openSearch();
  }
});
