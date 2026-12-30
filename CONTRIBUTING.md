# Contributing

Thanks for helping. The quickest route is the **Improve this lesson on GitHub** link at the bottom of any lesson.

## Edit or add a lesson

Lessons live in `content/lessons/`. The file name sets the line and the order: `d3-agent-graph.md` is stop 3 on line D.

```markdown
---
title: State, nodes and edges
short: Your first graph
summary: One sentence that also appears in search results.
minutes: 8
---
```

Run `npm run dev` and open the page. The build tells you if something is wrong.

### Show an example

Put the code in `examples/` and embed it, so that what people read is what gets tested:

````markdown
```python file=d1_first_graph.py
```
````

Examples must run with no API key. Use `get_model(demo=[...])` from `examples/model.py` for scripted replies.

### Add a diagram

A `trace` block describes boxes, arrows and steps:

````markdown
```trace
{"title": "One tool call",
 "nodes": {"model": [0, 0, "Model", "model"], "tool": [1, 0, "Tool", "tool"]},
 "edges": ["model>tool~", "tool>model~:result"],
 "steps": [["model>tool~", "The model asks for a tool.", {"request": "search"}]]}
```
````

- A node is `[column, row, label, kind]`. Kinds: `model`, `tool`, `store`, `human`, `end`, or leave it out.
- `~` curves an arrow, `~2` curves it more, `~-1` curves it the other way. `:text` adds a label.
- A step is `[node or arrow, sentence, state changes]`.

### Add a quiz

```json
[{"q": "Question?", "o": ["First", "Second", "Third"], "a": 1, "why": "Shown after the right answer."}]
```

`a` is the position of the right answer, counting from 0. Make wrong answers believable.

## Writing style

- Plain words and short sentences. Many readers use English as a second language.
- Explain a term the first time it appears, and add it to `content/glossary.json`.
- One idea per lesson, about 5 to 8 minutes.
- Say when *not* to use something.
- No sponsored links.
