// Pure graph logic for the builder: checks, a simulated run and Python output.
const RESERVED = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with State START END StateGraph TypedDict Annotated Literal add builder graph print next_path state".split(" "));

export function pyName(text) {
  let s = text.trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
  if (!s) s = "step";
  if (/^\d/.test(s)) s = `step_${s}`;
  return RESERVED.has(s) ? `${s}_step` : s;
}

const outs = (g, id) => g.edges.filter(([a]) => a === id).map(([, b]) => b);

function reach(from, next) {
  const seen = new Set([from]);
  const queue = [from];
  while (queue.length) for (const n of next(queue.pop())) if (!seen.has(n)) { seen.add(n); queue.push(n); }
  return seen;
}

export function analyse(g) {
  const issues = [];
  if (!outs(g, "START").length) return ["START isn't connected yet, so nothing would run."];
  const forward = reach("START", (id) => outs(g, id));
  const backward = reach("END", (id) => g.edges.filter(([, b]) => b === id).map(([a]) => a));
  for (const n of g.nodes) {
    if (n.id === "START" || n.id === "END") continue;
    if (!forward.has(n.id)) issues.push(`${n.name} can't be reached from START.`);
    else if (!backward.has(n.id)) issues.push(`${n.name} has no way to reach END.`);
  }
  return issues;
}

// Same rule as the generated code: a choosing node takes its exits in turn.
export function simulate(g, limit = 20) {
  const visits = {};
  const steps = [];
  let active = ["START"];
  while (active.length && steps.length < limit) {
    const moves = [];
    for (const id of active) {
      const targets = outs(g, id);
      if (!targets.length) continue;
      const n = g.nodes.find((x) => x.id === id);
      if (targets.length === 1 || n.mode === "all") moves.push(...targets.map((t) => [id, t]));
      else {
        visits[id] = (visits[id] || 0) + 1;
        moves.push([id, targets[(visits[id] - 1) % targets.length]]);
      }
    }
    if (!moves.length) break;
    steps.push(moves);
    active = [...new Set(moves.map(([, b]) => b))].filter((b) => b !== "END");
  }
  const finished = !active.length && steps.some((m) => m.some(([, b]) => b === "END"));
  return { steps, finished };
}

export function toPython(g) {
  const nodes = g.nodes.filter((n) => n.id !== "START" && n.id !== "END");
  if (!nodes.length) return "# Add a node to see its code here.";
  const name = Object.fromEntries(g.nodes.map((n) => [n.id, n.name]));
  const ref = (id) => (id === "START" || id === "END" ? id : `"${name[id]}"`);
  const choosers = g.nodes.filter((n) => n.mode !== "all" && outs(g, n.id).length > 1);
  const parts = [
    `from operator import add
from typing import Annotated, ${choosers.length ? "Literal, " : ""}TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    steps: Annotated[list[str], add]  # each node adds its name`,
  ];
  for (const n of nodes) parts.push(`def ${n.name}(state: State):
    # Your work goes here. Return only what changed.
    return {"steps": ["${n.name}"]}`);
  for (const n of choosers) {
    const targets = outs(g, n.id);
    const start = n.id === "START";
    parts.push(`def after_${start ? "start" : n.name}(state: State) -> Literal[${targets.map((t) => (t === "END" ? '"__end__"' : ref(t))).join(", ")}]:
    # Placeholder: ${start ? "takes the first path" : "takes each path in turn"}. Replace it with your own rule.
    paths = [${targets.map(ref).join(", ")}]
    return paths[${start ? "0" : `(state["steps"].count("${n.name}") - 1) % len(paths)`}]`);
  }
  const wire = ["builder = StateGraph(State)", ...nodes.map((n) => `builder.add_node("${n.name}", ${n.name})`)];
  for (const n of g.nodes) {
    const targets = outs(g, n.id);
    if (choosers.includes(n)) wire.push(`builder.add_conditional_edges(${ref(n.id)}, after_${n.id === "START" ? "start" : n.name})`);
    else for (const t of targets) wire.push(`builder.add_edge(${ref(n.id)}, ${ref(t)})`);
  }
  wire.push("graph = builder.compile()", "", 'print(graph.invoke({"steps": []}))');
  parts.push(wire.join("\n"));
  return parts.join("\n\n\n") + "\n";
}
