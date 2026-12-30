---
title: State, nodes and edges
short: Your first graph
summary: "The three ideas behind LangGraph: shared state, functions that update it, and arrows between them."
minutes: 8
---
LangGraph is a Python and JavaScript library for building workflows and agents as graphs. You could write them as plain code, as you did in Line C. A graph gives you things that are tedious to build yourself: saved progress, pausing for a person, live streaming and a drawing that always matches the code.

There are three ideas:

- **State** is a typed dictionary that everyone shares.
- **Nodes** are functions. They read the state and return *only what changed*.
- **Edges** say which node runs next.

```trace
{"title":"Watch the state change","nodes":{"start":[0,0,"START","end"],"plan":[1,0,"plan"],"write":[2,0,"write"],"end":[3,0,"END","end"]},"edges":["start>plan","plan>write","write>end"],"steps":[["start>plan","invoke() puts your input into the state.",{"topic":"tides","draft":"(not set)","log":"[]"}],["plan","plan returns only a log entry. The reducer appends it.",{"log":"[planned tides]"}],["plan>write","The edge hands the state to the next node."],["write","write returns a draft and one more log entry.",{"draft":"A short note about tides.","log":"[planned tides, wrote draft]"}],["write>end","The final state is what invoke() returns to you."]]}
```

## The complete program

```python file=d1_first_graph.py
```

## Reducers decide how updates merge

By default a returned value *replaces* the old one. That's right for `draft`. It would be wrong for `log`, where each node adds an entry. `Annotated[list[str], add]` attaches a **reducer**: a function that combines old and new.

Forgetting the reducer is the most common LangGraph bug. The symptom is a list that only ever contains its last item.

When you store chat messages, use the ready-made `MessagesState`. Its reducer appends new messages and can replace existing ones by id.

## Compile, then run

`compile()` checks the structure and returns something you can `invoke` or `stream`. `draw_mermaid()` prints the graph as Mermaid text, which GitHub renders as a diagram. You can also sketch one in the [graph builder](/playground/) and copy the Python.

```quiz
[{"q":"Your messages list holds only the latest message after each node. What is missing?","o":["An edge back to START","A reducer on the messages key","A larger context window"],"a":1,"why":"Without a reducer each update replaces the old value. A reducer such as add makes it append."},
{"q":"What should a node return?","o":["The keys it wants to change","A full copy of the state","The name of the next node"],"a":0,"why":"LangGraph merges a partial update into the state. Returning everything risks doubling lists that have reducers."}]
```
