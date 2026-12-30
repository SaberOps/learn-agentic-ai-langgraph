import { NODE_H, NODE_W, edgePath } from "/assets/geometry.js";
import { analyse, simulate, toPython, pyName } from "/assets/graph.js";

const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const W = 780;
const H = 460;
const board = $("#board");
board.setAttribute("viewBox", `0 0 ${W} ${H}`);

const START = { id: "START", name: "START", x: 90, y: 220 };
const END = { id: "END", name: "END", x: 690, y: 220 };
const make = (nodes, edges) => ({
  nodes: [START, ...nodes.map(([name, x, y, mode]) => ({ id: name, name, x, y, mode: mode || "choose" })), END].map((n) => ({ mode: "choose", ...n })),
  edges: edges.map((e) => e.split(">")),
});
const presets = {
  "Agent loop": make([["agent", 350, 150], ["tools", 350, 330]], ["START>agent", "agent>tools", "tools>agent", "agent>END"]),
  Chain: make([["outline", 290, 220], ["write", 490, 220]], ["START>outline", "outline>write", "write>END"]),
  Router: make([["classify", 270, 220], ["refund", 480, 80], ["technical", 480, 220], ["human", 480, 360]], ["START>classify", "classify>refund", "classify>technical", "classify>human", "refund>END", "technical>END", "human>END"]),
  "Parallel checks": make([["draft", 250, 220, "all"], ["facts", 420, 100], ["tone", 420, 340], ["combine", 560, 220]], ["START>draft", "draft>facts", "draft>tone", "facts>combine", "tone>combine", "combine>END"]),
  "Writer and critic": make([["writer", 270, 220], ["critic", 480, 220]], ["START>writer", "writer>critic", "critic>writer", "critic>END"]),
};

let g = load() || structuredClone(presets["Agent loop"]);
let selected = null; // {node: id} or {edge: index}
let running = 0;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem("graph"));
    const ids = new Set(s.nodes.map((n) => n.id));
    const ok = ids.has("START") && ids.has("END") && s.nodes.every((n) => typeof n.name === "string" && isFinite(n.x) && isFinite(n.y)) && s.edges.every(([a, b]) => ids.has(a) && ids.has(b));
    return ok ? s : null;
  } catch {
    return null;
  }
}
const node = (id) => g.nodes.find((n) => n.id === id);
const el = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.append(e);
  return e;
};
const isFixed = (id) => id === "START" || id === "END";

function draw() {
  board.replaceChildren();
  g.edges.forEach(([a, b], i) => {
    const back = g.edges.some(([x, y]) => x === b && y === a);
    const { d } = edgePath(node(a), node(b), back ? 1 : 0);
    const group = el("g", { class: `edge${selected?.edge === i ? " selected" : ""}`, "data-edge": i, "data-key": `${a}>${b}` }, board);
    el("path", { d, class: "grab" }, group);
    el("path", { d, class: "wire", "marker-end": "url(#arrow)" }, group);
  });
  for (const n of g.nodes) {
    const fixed = isFixed(n.id);
    const group = el("g", { class: `node ${fixed ? "k-end" : "k-step"}${selected?.node === n.id ? " selected" : ""}`, "data-node": n.id, transform: `translate(${n.x} ${n.y})`, tabindex: 0, role: "button", "aria-label": `Node ${n.name}` }, board);
    el("rect", { x: -NODE_W / 2, y: -NODE_H / 2, width: NODE_W, height: NODE_H, rx: fixed ? 24 : 6 }, group);
    el("text", { y: 5 }, group).textContent = n.name.length > 15 ? n.name.slice(0, 14) + "…" : n.name;
    if (n.id !== "END") {
      el("circle", { class: "port-hit", cx: NODE_W / 2, r: 18, "data-port": n.id }, group);
      el("circle", { class: "port", cx: NODE_W / 2, r: 7 }, group);
    }
  }
}

function refresh() {
  draw();
  $("#output").textContent = toPython(g);
  const issues = analyse(g);
  $("#issues").replaceChildren(
    ...(issues.length ? issues : ["All good. Every node can be reached and has a way to END."]).map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      li.className = issues.length ? "bad" : "good";
      return li;
    }),
  );
  inspect();
  try { localStorage.setItem("graph", JSON.stringify(g)); } catch {}
}

function button(text, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.addEventListener("click", action);
  return b;
}
function labelled(text, control) {
  const l = document.createElement("label");
  l.append(text, control);
  return l;
}
function selectBox(options, value, onChange) {
  const s = document.createElement("select");
  for (const [v, t] of options) s.add(new Option(t, v, false, v === value));
  s.addEventListener("change", () => onChange(s.value));
  return s;
}
const heading = (t) => Object.assign(document.createElement("h2"), { textContent: t });
const para = (t) => Object.assign(document.createElement("p"), { textContent: t });

function inspect() {
  const box = $("#inspector");
  if (box.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
  if (selected?.edge !== undefined) {
    const [a, b] = g.edges[selected.edge];
    box.replaceChildren(heading("Edge"), para(`${node(a).name} to ${node(b).name}`), button("Delete edge", removeSelected));
    return;
  }
  const n = selected && node(selected.node);
  if (!n) {
    box.replaceChildren(heading("Selection"), para("Select a node or an edge to edit it."));
    return;
  }
  const parts = [heading(isFixed(n.id) ? n.name : "Node")];
  if (!isFixed(n.id)) {
    const input = document.createElement("input");
    input.value = n.name;
    input.maxLength = 30;
    input.addEventListener("input", () => {
      n.name = unique(pyName(input.value), n.id);
      refresh();
    });
    input.addEventListener("blur", () => { input.value = n.name; });
    parts.push(labelled("Name", input));
  }
  if (n.id !== "END") {
    const outs = g.edges.filter(([a]) => a === n.id).map(([, b]) => b);
    const free = g.nodes.filter((m) => m.id !== "START" && m.id !== n.id && !outs.includes(m.id));
    if (free.length)
      parts.push(labelled("Connect to", selectBox([["", "Choose a node"], ...free.map((m) => [m.id, m.name])], "", (to) => { if (to) connect(n.id, to); })));
    if (outs.length > 1)
      parts.push(labelled("With several exits", selectBox([["choose", "Choose one"], ["all", "Run all at once"]], n.mode, (v) => { n.mode = v; refresh(); })));
  }
  if (!isFixed(n.id)) parts.push(button("Delete node", removeSelected));
  if (n.id === "END") parts.push(para("Where the run finishes."));
  box.replaceChildren(...parts);
}

function unique(name, self) {
  let out = name;
  for (let i = 2; g.nodes.some((n) => n.id !== self && n.name === out); i++) out = `${name}_${i}`;
  return out;
}
function select(s) {
  if (document.activeElement?.closest?.("#inspector")) document.activeElement.blur();
  selected = s;
  draw();
  inspect();
}
function connect(a, b) {
  if (a === b || b === "START" || a === "END" || g.edges.some(([x, y]) => x === a && y === b)) return;
  g.edges.push([a, b]);
  refresh();
}
function removeSelected() {
  if (selected?.edge !== undefined) g.edges.splice(selected.edge, 1);
  else if (selected?.node && !isFixed(selected.node)) {
    g.edges = g.edges.filter((e) => !e.includes(selected.node));
    g.nodes = g.nodes.filter((n) => n.id !== selected.node);
  } else return;
  selected = null;
  stopRun();
  refresh();
}

/* ---------- pointer ---------- */
const point = (e) => {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse());
  return [p.x, p.y];
};
const nodeAt = (x, y) => g.nodes.find((n) => Math.abs(n.x - x) <= NODE_W / 2 + 6 && Math.abs(n.y - y) <= NODE_H / 2 + 6);

board.addEventListener("pointerdown", (e) => {
  stopRun();
  const port = e.target.dataset.port;
  const edge = e.target.closest("[data-edge]");
  const id = e.target.closest("[data-node]")?.dataset.node;
  const [x, y] = point(e);
  if (port) {
    board.setPointerCapture(e.pointerId);
    const from = node(port);
    const line = el("path", { class: "wire pending" }, board);
    const move = (ev) => {
      const [mx, my] = point(ev);
      line.setAttribute("d", `M${from.x + NODE_W / 2} ${from.y}L${mx} ${my}`);
    };
    drag(move, (ev) => {
      line.remove();
      const hit = nodeAt(...point(ev));
      if (hit && hit.id !== port) connect(port, hit.id);
      else select({ node: port });
    });
  } else if (id) {
    board.setPointerCapture(e.pointerId);
    select({ node: id });
    const n = node(id);
    const [dx, dy] = [n.x - x, n.y - y];
    drag((ev) => {
      const [mx, my] = point(ev);
      n.x = Math.round(Math.min(W - NODE_W / 2 - 10, Math.max(NODE_W / 2 + 4, mx + dx)));
      n.y = Math.round(Math.min(H - NODE_H / 2 - 4, Math.max(NODE_H / 2 + 4, my + dy)));
      draw();
    }, refresh);
  } else select(edge ? { edge: Number(edge.dataset.edge) } : null);
});
function drag(move, finish) {
  const end = (e) => {
    board.removeEventListener("pointermove", move);
    board.removeEventListener("pointerup", end);
    board.removeEventListener("pointercancel", end);
    finish(e);
  };
  board.addEventListener("pointermove", move);
  board.addEventListener("pointerup", end);
  board.addEventListener("pointercancel", end);
}
board.addEventListener("keydown", (e) => {
  const id = e.target.dataset?.node;
  if (!id) {
    return;
  }
  const n = node(id);
  const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
  if (e.key === "Enter" || e.key === " ") select({ node: id });
  else if (e.key === "Delete" || e.key === "Backspace") { select({ node: id }); removeSelected(); }
  else if (step) {
    n.x = Math.min(W - 76, Math.max(70, n.x + step[0]));
    n.y = Math.min(H - 28, Math.max(28, n.y + step[1]));
    refresh();
  } else return;
  e.preventDefault();
  board.querySelector(`[data-node="${CSS.escape(id)}"]`)?.focus();
});

/* ---------- run ---------- */
function stopRun() {
  running++;
  $("#run").textContent = "Run";
  board.querySelectorAll(".on, .token").forEach((e) => (e.matches(".token") ? e.remove() : e.classList.remove("on")));
}
async function run() {
  if ($("#run").textContent === "Stop") return stopRun();
  select(null);
  stopRun();
  const id = running;
  $("#run").textContent = "Stop";
  const { steps, finished } = simulate(g);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const log = $("#log");
  log.textContent = "START";
  for (const moves of steps) {
    board.querySelectorAll(".on").forEach((e) => e.classList.remove("on"));
    const tokens = moves.map(([a, b]) => {
      const edge = board.querySelector(`[data-key="${CSS.escape(`${a}>${b}`)}"]`);
      edge.classList.add("on");
      const path = edge.querySelector(".wire");
      return { path, len: path.getTotalLength(), dot: el("circle", { r: 8, class: "token" }, board) };
    });
    const begin = performance.now();
    const time = calm ? 1 : 700;
    await new Promise((resolve) => {
      (function frame() {
        if (id !== running) return resolve();
        const t = Math.min(1, (performance.now() - begin) / time);
        for (const { path, len, dot } of tokens) {
          const p = path.getPointAtLength(len * t);
          dot.setAttribute("transform", `translate(${p.x} ${p.y})`);
        }
        t < 1 ? requestAnimationFrame(frame) : resolve();
      })();
    });
    if (id !== running) return;
    tokens.forEach(({ dot }) => dot.remove());
    const reached = [...new Set(moves.map(([, b]) => b))];
    for (const b of reached) board.querySelector(`[data-node="${CSS.escape(b)}"]`)?.classList.add("on");
    log.textContent += ` → ${reached.map((b) => node(b).name).join(" + ")}`;
    await new Promise((r) => setTimeout(r, 300));
    if (id !== running) return;
  }
  if (!finished) log.textContent += ". Stopped: this graph never reaches END.";
  $("#run").textContent = "Run";
}

/* ---------- toolbar ---------- */
const preset = $("#preset");
preset.add(new Option("Choose an example", ""));
for (const name in presets) preset.add(new Option(name, name));
preset.addEventListener("change", () => {
  if (!preset.value) return;
  stopRun();
  g = structuredClone(presets[preset.value]);
  selected = null;
  $("#log").textContent = "Press Run to follow a request from START.";
  refresh();
});
$("#add").addEventListener("click", () => {
  stopRun();
  const spots = [[390, 220], [390, 80], [390, 380], [240, 80], [540, 80], [240, 380], [540, 380], [240, 220], [540, 220]];
  const [x, y] = spots.find(([sx, sy]) => !g.nodes.some((n) => Math.abs(n.x - sx) < NODE_W && Math.abs(n.y - sy) < NODE_H + 10)) || [390, 300];
  const id = `n${Date.now()}`;
  g.nodes.push({ id, name: unique("step", id), x, y, mode: "choose" });
  selected = { node: id };
  refresh();
});
$("#clear").addEventListener("click", () => {
  stopRun();
  g = make([], []);
  selected = null;
  preset.value = "";
  $("#log").textContent = "Add a node, then connect START to it.";
  refresh();
});
$("#run").addEventListener("click", run);
refresh();
