import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import { NODE_H, NODE_W, edgePath } from "../src/assets/geometry.js";

hljs.registerLanguage("python", python);

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8").replace(/\r\n/g, "\n");
const course = JSON.parse(read("content", "course.json"));
const glossary = JSON.parse(read("content", "glossary.json"));
const SITE = (process.env.URL || course.url).replace(/\/$/, "");
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const jsonTag = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

/* ---------- lessons ---------- */

function parseLesson(file) {
  const [, head, body] = read("content", "lessons", file).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || [];
  if (!head) throw new Error(`${file}: missing front matter`);
  const meta = Object.fromEntries(
    head.split("\n").map((l) => {
      const i = l.indexOf(":");
      const v = l.slice(i + 1).trim();
      return [l.slice(0, i), v.startsWith('"') ? JSON.parse(v) : v];
    }),
  );
  for (const key of ["title", "short", "summary", "minutes"])
    if (!meta[key]) throw new Error(`${file}: missing "${key}"`);
  const slug = file.replace(/\.md$/, "");
  return { ...meta, body, slug, line: slug[0], code: slug.slice(0, 2).toUpperCase(), href: `/learn/${slug}/` };
}

const lessons = fs.readdirSync(path.join(root, "content", "lessons")).filter((f) => f.endsWith(".md")).sort().map(parseLesson);
for (const line of course.lines) line.lessons = lessons.filter((l) => l.line === line.id);
const bySlug = Object.fromEntries(lessons.map((l) => [l.slug, l]));

/* ---------- traces: step-through diagrams ---------- */

function parseEdge(text, where) {
  const m = text.match(/^(\w+)>(\w+)(?:~(-?[\d.]*))?(?::(.+))?$/);
  if (!m) throw new Error(`${where}: bad edge "${text}"`);
  const bend = text.includes("~") ? (m[3] === "" ? 1 : m[3] === "-" ? -1 : Number(m[3])) : 0;
  return { from: m[1], to: m[2], bend, label: m[4], key: `${m[1]}>${m[2]}` };
}

function renderTrace(raw, where) {
  const t = JSON.parse(raw);
  const nodes = {};
  for (const [id, [col, row, label, kind = "step"]] of Object.entries(t.nodes))
    nodes[id] = { id, x: col * 214, y: row * 122, label, kind };
  const edges = t.edges.map((e) => parseEdge(e, where));
  const known = new Set([...Object.keys(nodes), ...edges.map((e) => e.key)]);

  const xs = Object.values(nodes).map((n) => n.x);
  const ys = Object.values(nodes).map((n) => n.y);
  const pad = 14;
  let top = Math.min(...ys) - NODE_H / 2 - (t.groups ? 34 : pad);
  let bottom = Math.max(...ys) + NODE_H / 2 + pad;
  const drawn = edges.map((e) => {
    if (!nodes[e.from] || !nodes[e.to]) throw new Error(`${where}: edge ${e.key} uses an unknown node`);
    const p = edgePath(nodes[e.from], nodes[e.to], e.bend);
    top = Math.min(top, p.mid[1] - 20);
    bottom = Math.max(bottom, p.mid[1] + 20);
    return { ...e, ...p };
  });
  const left = Math.min(...xs) - NODE_W / 2 - pad;
  const width = Math.max(...xs) + NODE_W / 2 + pad - left;

  const groups = (t.groups || []).map(([name, ids]) => {
    const gx = ids.map((i) => nodes[i].x);
    const gy = ids.map((i) => nodes[i].y);
    const x = Math.min(...gx) - NODE_W / 2 - 10;
    const y = Math.min(...gy) - NODE_H / 2 - 10;
    return `<g class="group"><rect x="${x}" y="${y}" width="${Math.max(...gx) - Math.min(...gx) + NODE_W + 20}" height="${Math.max(...gy) - Math.min(...gy) + NODE_H + 20}" rx="10"/><text x="${x + 2}" y="${y - 7}">${esc(name)}</text></g>`;
  });

  const steps = t.steps.map(([at, say, state]) => {
    const focus = [at].flat().map((f) => (f.includes(">") ? parseEdge(f, where).key : f));
    for (const f of focus) if (!known.has(f)) throw new Error(`${where}: step points at unknown "${f}"`);
    return { focus, say, state: state || {} };
  });

  const svg = `<svg viewBox="${left} ${top} ${width} ${bottom - top}" width="${width}" height="${bottom - top}" role="img" aria-label="Diagram: ${esc(t.title)}. ${esc(Object.values(nodes).map((n) => n.label).join(", "))}.">
${groups.join("")}
${drawn.map((e) => `<g class="edge" data-id="${e.key}"><path d="${e.d}" marker-end="url(#arrow)"/>${e.label ? `<text x="${e.mid[0]}" y="${e.mid[1] + 4}">${esc(e.label)}</text>` : ""}</g>`).join("\n")}
${Object.values(nodes).map((n) => `<g class="node k-${n.kind}" data-id="${n.id}"><rect x="${n.x - NODE_W / 2}" y="${n.y - NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="${n.kind === "end" || n.kind === "human" ? 24 : 6}"/><text x="${n.x}" y="${n.y + 5}">${esc(n.label)}</text></g>`).join("\n")}
</svg>`;

  return `<figure class="trace"><figcaption>${esc(t.title)}</figcaption>
<div class="trace-canvas" tabindex="0" role="region" aria-label="${esc(t.title)}, diagram">${svg}</div>
<ol class="trace-steps">${steps.map((s) => `<li>${esc(s.say)}</li>`).join("")}</ol>
<script type="application/json">${jsonTag(steps)}</script></figure>\n`;
}

function renderQuiz(raw, where) {
  const items = JSON.parse(raw);
  return `<section class="quiz" aria-labelledby="quiz-h"><h2 id="quiz-h">Check yourself</h2>${items
    .map((it, i) => {
      if (!it.o[it.a] || !it.why) throw new Error(`${where}: quiz question ${i + 1} is incomplete`);
      return `<fieldset data-answer="${it.a}"><legend>${esc(it.q)}</legend>${it.o.map((o) => `<button type="button" class="option">${esc(o)}</button>`).join("")}<p class="why" hidden>${esc(it.why)}</p></fieldset>`;
    })
    .join("")}</section>\n`;
}

function renderBody(lesson) {
  const where = `content/lessons/${lesson.slug}.md`;
  const md = new Marked({
    renderer: {
      code({ text, lang = "" }) {
        const [type, ...rest] = lang.split(" ");
        if (type === "trace") return renderTrace(text, where);
        if (type === "quiz") return renderQuiz(text, where);
        const file = rest.join(" ").match(/file=(\S+)/)?.[1];
        const code = file ? read("examples", file).trimEnd() : text;
        const html = type === "python" ? hljs.highlight(code, { language: "python" }).value : esc(code);
        const name = file
          ? `<a href="${course.repo}/blob/main/examples/${file}">examples/${file}</a>`
          : `<span>${type === "python" ? "Python" : "Text"}</span>`;
        return `<div class="code"><div class="code-bar">${name}<button type="button" class="copy">Copy</button></div><pre tabindex="0"><code>${html}</code></pre></div>\n`;
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        if (href.startsWith("repo:")) href = `${course.repo}/edit/main/${where}`;
        return `<a href="${esc(href)}">${text}</a>`;
      },
      table(token) {
        const cell = (c, tag) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        return `<div class="table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${token.header.map((c) => cell(c, "th")).join("")}</tr></thead><tbody>${token.rows.map((r) => `<tr>${r.map((c) => cell(c, "td")).join("")}</tr>`).join("")}</tbody></table></div>\n`;
      },
    },
  });
  return md.parse(lesson.body);
}

/* ---------- metro map ---------- */

function renderMap() {
  const pos = {};
  const [a, b, c, d, e, f] = course.lines.map((l) => l.lessons);
  a.forEach((l, i) => (pos[l.slug] = [50, 90 + i * 114, i === 3 ? "below" : "right"]));
  b.forEach((l, i) => (pos[l.slug] = [236, 432 - i * 114, i === 3 ? "top" : "right"]));
  const rows = [90, 204, 318, 432];
  [c, d, e, f].forEach((line, r) =>
    line.forEach((l, i) => (pos[l.slug] = [500 + i * 128, rows[r], "below"])),
  );
  const end = (line) => 500 + (line.length - 1) * 128;
  const branch = (offset, turn, y, line) => {
    const y0 = 90 + offset;
    return `M236 ${y0}H${turn - 14}Q${turn} ${y0} ${turn} ${y0 + 14}V${y - 14}Q${turn} ${y} ${turn + 14} ${y}H${end(line)}`;
  };
  const paths = {
    f: branch(12, 392, 432, f),
    e: branch(4, 408, 318, e),
    d: branch(-4, 424, 204, d),
    c: `M236 78H452L464 90H${end(c)}`,
    b: "M236 432V90",
    a: "M50 90V418Q50 432 64 432H236",
  };
  const wrap = (text) => {
    const words = text.split(" ");
    const lines = [""];
    for (const w of words) {
      const cur = lines.at(-1);
      if (cur && (cur + " " + w).length > 14) lines.push(w);
      else lines[lines.length - 1] = cur ? `${cur} ${w}` : w;
    }
    return lines;
  };
  const station = (l) => {
    const [x, y, side] = pos[l.slug];
    const hub = l.slug.startsWith("b4");
    const mark = hub
      ? `<rect class="stop" x="${x - 11}" y="${y - 23}" width="22" height="46" rx="11"/>`
      : `<circle class="stop" cx="${x}" cy="${y}" r="10"/>`;
    const lines = side === "top" ? [l.short] : wrap(l.short);
    const [tx, ty, anchor] =
      side === "right" ? [x + 20, y - 3 - (lines.length - 1) * 8, "start"] : side === "top" ? [x, y - 50, "middle"] : [x, y + 30, "middle"];
    return `<a href="${l.href}" class="station line-${l.line}" data-slug="${l.slug}"><title>${l.code} ${esc(l.title)}</title><rect class="hit" x="${side === "right" ? x - 18 : x - 60}" y="${side === "top" ? y - 66 : y - 20}" width="${side === "right" ? 140 : 120}" height="${side === "top" ? 90 : 88}"/>${mark}<text x="${tx}" y="${ty}" text-anchor="${anchor}"><tspan class="code-label">${l.code}</tspan>${lines.map((s) => `<tspan x="${tx}" dy="17">${esc(s)}</tspan>`).join("")}</text></a>`;
  };
  const names = { c: 90, d: 204, e: 318, f: 432 };
  return `<svg class="map" viewBox="0 14 1220 498" role="group" aria-label="Course map with six lines and ${lessons.length} lessons">
${["f", "e", "d", "c", "b", "a"].map((id) => `<path class="track line-${id}" d="${paths[id]}"/>`).join("\n")}
<text class="line-name line-a" x="40" y="64">Foundations</text>
<text class="line-name line-b" x="236" y="466" text-anchor="middle">Agents</text>
${Object.entries(names).map(([id, y]) => `<text class="line-name line-${id}" x="500" y="${y - 22}" text-anchor="start" dx="-8">${esc(course.lines.find((l) => l.id === id).name)}</text>`).join("")}
${lessons.map(station).join("\n")}
</svg>`;
}

/* ---------- pages ---------- */

const logo = `<svg class="logo" viewBox="0 0 34 24" aria-hidden="true"><path d="M8 16 26 8"/><circle cx="7" cy="16.5" r="5"/><circle cx="27" cy="7.5" r="5"/></svg>`;
const arrowDefs = `<svg width="0" height="0" class="defs" aria-hidden="true"><defs><marker id="arrow" viewBox="0 0 8 8" refX="2" refY="4" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 8 4 0 8z" fill="context-stroke"/></marker></defs></svg>`;
const count = lessons.length;
const minutes = lessons.reduce((s, l) => s + Number(l.minutes), 0);

function page({ url, title, description, main, cls = "", ld, scripts = [] }) {
  const nav = [["/#lines", "Lessons"], ["/playground/", "Graph builder"], ["/glossary/", "Glossary"], [course.repo, "GitHub"]]
    .map(([h, t]) => `<a href="${h}"${h === url ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(course.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/assets/social.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101820">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/theme.js"></script>
<script type="module" src="/assets/site.js"></script>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join("")}
${ld ? `<script type="application/ld+json">${jsonTag({ "@context": "https://schema.org", ...ld })}</script>` : ""}
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="sign"><div class="wrap">
<a class="brand" href="/">${logo}<span>${esc(course.name)}</span></a>
<nav aria-label="Main">${nav}</nav>
<div class="tools"><button type="button" id="search-open" aria-label="Search lessons"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 5 5"/></svg></button><button type="button" id="theme" aria-label="Switch between light and dark"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path class="half" d="M10 3a7 7 0 0 1 0 14z"/></svg></button></div>
</div></header>
<main id="main">${main}</main>
<footer><div class="wrap"><p>${esc(course.name)} is free and open source. Text is CC BY 4.0, code is MIT.</p><p>No account, ads or tracking. Your progress stays in this browser.</p><p><a href="${course.repo}">Source on GitHub</a> <a href="${course.repo}/issues/new">Report a mistake</a></p></div></footer>
<dialog id="search" aria-label="Search"><form method="dialog"><input type="search" placeholder="Search lessons and terms" aria-label="Search lessons and terms" autocomplete="off"><button>Close</button></form><ul></ul></dialog>
${arrowDefs}
</body></html>`;
  const file = url.endsWith(".html") ? url : path.join(url, "index.html");
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.writeFileSync(path.join(out, file), html);
}

const badge = (l) => `<span class="badge line-${l.line}">${l.code}</span>`;
const stopList = (line, current) =>
  `<ol class="stops line-${line.id}">${line.lessons.map((l) => `<li data-slug="${l.slug}"><a href="${l.href}"${l === current ? ' aria-current="page"' : ""}><b>${l.code}</b> ${esc(current ? l.short : l.title)}</a>${current ? "" : `<span class="mins">${l.minutes} min</span>`}</li>`).join("")}</ol>`;

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, "src", "assets"), path.join(out, "assets"), { recursive: true });
fs.mkdirSync(path.join(out, "assets", "fonts"), { recursive: true });
for (const f of ["overpass", "overpass-mono"])
  fs.copyFileSync(path.join(root, `node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`), path.join(out, "assets", "fonts", `${f}.woff2`));

page({
  url: "/",
  title: `${course.name}: learn AI agents and LangGraph for free`,
  description: course.description,
  cls: "home",
  ld: { "@type": "Course", name: course.name, description: course.description, url: SITE, isAccessibleForFree: true, inLanguage: "en", provider: { "@type": "Organization", name: course.name, url: SITE }, offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" }, hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${Math.round(minutes / 60)}H` } },
  main: `<section class="hero wrap"><h1>Learn to build AI agents, one&nbsp;station at a time</h1>
<div class="hero-side"><p>${count} short lessons, from how a language model works to running LangGraph in production. Free and open source, with no account.</p>
<p class="actions"><a class="button" id="resume" href="${lessons[0].href}">Start at A1</a><a class="quiet" href="/playground/">Try the graph builder</a></p></div></section>
<div class="wrap map-wrap">${renderMap()}<p class="map-note"><span id="progress">Every stop is a lesson. Take A and B first, then any line you like.</span></p></div>
<section class="wrap lines" id="lines"><h2>All lessons</h2><div class="line-grid">${course.lines.map((line) => `<section class="line-card line-${line.id}"><h3><span class="bullet">${line.id.toUpperCase()}</span>${esc(line.name)}</h3><p>${esc(line.about)}</p>${stopList(line)}</section>`).join("")}</div></section>
<section class="wrap ways"><h2>How to use it</h2><div class="ways-grid"><div><h3>Step through the diagrams</h3><p>Each lesson has a trace. Press Next and watch the state change as a request moves through the system.</p></div><div><h3>Run the code</h3><p>All the Python examples run as they are, using scripted replies. Point them at a free local model through Ollama when you want real ones.</p></div><div><h3>Make it better</h3><p>Lessons are Markdown files on GitHub. Fix a typo, clear up a sentence or add a station. <a href="${course.repo}/blob/main/CONTRIBUTING.md">See how to contribute</a>.</p></div></div></section>`,
});

lessons.forEach((l, i) => {
  const line = course.lines.find((x) => x.id === l.line);
  const next = lessons[i + 1];
  const prev = lessons[i - 1];
  page({
    url: l.href,
    title: `${l.title} | ${course.name}`,
    description: l.summary,
    cls: `lesson line-${l.line}`,
    ld: { "@type": "LearningResource", name: l.title, description: l.summary, url: SITE + l.href, timeRequired: `PT${l.minutes}M`, isAccessibleForFree: true, learningResourceType: "Lesson", inLanguage: "en", license: "https://creativecommons.org/licenses/by/4.0/", isPartOf: { "@type": "Course", name: course.name, description: course.description, url: SITE } },
    main: `<div class="wrap lesson-grid"><aside><details open><summary><span class="bullet">${line.id.toUpperCase()}</span>${esc(line.name)}</summary>${stopList(line, l)}</details></aside>
<article data-slug="${l.slug}"><header class="lesson-head">${badge(l)}<h1>${esc(l.title)}</h1><p class="lede">${esc(l.summary)}</p><p class="meta">${l.minutes} minutes</p></header>
<div class="prose">${renderBody(l)}</div>
<div class="finish">${next ? `<a class="button done-next" href="${next.href}">Done. Next: ${next.code} ${esc(next.short)}</a>` : `<a class="button done-next" href="/">Finish the course</a>`}<button type="button" class="quiet toggle-done">Mark as done</button></div>
<p class="page-links">${prev ? `<a href="${prev.href}">Back to ${prev.code} ${esc(prev.short)}</a>` : ""}<a href="${course.repo}/edit/main/content/lessons/${l.slug}.md">Improve this lesson on GitHub</a></p></article></div>`,
  });
});

page({
  url: "/glossary/",
  title: `Agentic AI glossary | ${course.name}`,
  description: `${glossary.length} terms from AI agents, LangGraph, RAG and MCP, each explained in a sentence or two.`,
  cls: "simple",
  main: `<div class="wrap narrow"><h1>Glossary</h1><p class="lede">The words you'll meet, each in a sentence or two, with the lesson that explains it.</p><dl class="glossary">${glossary.map(([term, def, slug]) => {
    if (!bySlug[slug]) throw new Error(`glossary: "${term}" links to unknown lesson ${slug}`);
    return `<div id="${term.toLowerCase().replace(/\W+/g, "-")}"><dt>${esc(term)}</dt><dd>${esc(def)} <a href="${bySlug[slug].href}">${bySlug[slug].code} ${esc(bySlug[slug].short)}</a></dd></div>`;
  }).join("")}</dl></div>`,
});

page({
  url: "/playground/",
  title: `LangGraph graph builder | ${course.name}`,
  description: "Draw a graph in your browser, watch it run and copy working LangGraph Python code. Free, with no account.",
  cls: "simple play",
  scripts: ["/assets/playground.js"],
  main: read("src", "playground.html"),
});

page({
  url: "/404.html",
  title: `Page not found | ${course.name}`,
  description: "This page does not exist.",
  cls: "simple",
  main: `<div class="wrap narrow"><h1>No station here</h1><p class="lede">This page doesn't exist, or it has moved. The map has every lesson.</p><p><a class="button" href="/">Go to the map</a></p></div>`,
});

fs.writeFileSync(path.join(out, "search.json"), JSON.stringify([
  ...lessons.map((l) => ({ t: l.title, s: l.summary, c: l.code, l: l.line, u: l.href, k: l.body.replace(/```[\s\S]*?```/g, " ").replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").toLowerCase() })),
  ...glossary.map(([t, s]) => ({ t, s, u: `/glossary/#${t.toLowerCase().replace(/\W+/g, "-")}`, k: "" })),
]));
const urls = ["/", ...lessons.map((l) => l.href), "/playground/", "/glossary/"];
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("")}</urlset>\n`);
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

/* ---------- every internal link must lead somewhere ---------- */

for (const u of [...urls, "/404.html"]) {
  const html = fs.readFileSync(path.join(out, u.endsWith(".html") ? u : path.join(u, "index.html")), "utf8");
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
    const target = path.join(out, href.endsWith("/") ? path.join(href, "index.html") : href);
    if (!fs.existsSync(target)) throw new Error(`${u} links to ${href}, which doesn't exist`);
  }
}
console.log(`Built ${urls.length + 1} pages (${count} lessons, ${minutes} minutes) for ${SITE}`);
