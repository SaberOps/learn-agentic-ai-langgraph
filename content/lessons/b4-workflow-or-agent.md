---
title: Workflow or agent?
short: Workflow or agent
summary: If you can draw the steps, code the steps. Save agents for work whose path you can't predict.
minutes: 6
---
You now have two ways to build with a model:

- In a **workflow**, your code decides the order of steps. Models do the work inside them.
- In an **agent**, the model decides the order of steps.

Agents get the attention. Workflows are cheaper, quicker, easier to test and enough for a large share of real products.

```trace
{"title":"The same task, two ways","nodes":{"in":[0,0.5,"Invoice","store"],"read":[1,0,"Read fields","model"],"save":[2,0,"Save"],"agent":[1,1,"Agent","model"],"tools":[2,1,"Any tool","tool"]},"edges":["in>read","read>save","in>agent","agent>tools~","tools>agent~"],"steps":[["in>read","As a workflow: one model call reads the invoice.",{"model calls":"1","path":"always the same"}],["read>save","Then plain code saves it. Done.",{"model calls":"1","easy to test":"yes"}],["in>agent","As an agent: the model is asked to 'handle this invoice'.",{"model calls":"1","path":"unknown","easy to test":"harder"}],["agent>tools~","It chooses a tool. Maybe the right one.",{"model calls":"2"}],["tools>agent~","And chooses again. More calls for the same result.",{"model calls":"4 or more"}]]}
```

## Four questions

1. **Can you draw the steps in advance?** If yes, build the workflow.
2. **Does each result change what to do next?** Debugging and open-ended research do. That favours an agent.
3. **Can the result be checked?** Agents do well when there is feedback, such as tests that pass or fail.
4. **What does a mistake cost?** If it can't be undone, keep a person in the loop, whichever you choose.

| Task | Better fit | Reason |
|---|---|---|
| Translate and format release notes | Workflow | Same steps every time |
| Sort incoming email | Workflow | One decision, known options |
| Find why a test fails | Agent | Each clue decides the next step |
| Answer from company docs | Start with a workflow | Add a loop only if one search isn't enough |

## You can mix them

The most dependable systems are often workflows with one agent inside: fixed steps before and after, and freedom only where it's needed. Building that mix is what LangGraph is for.

The map splits here. [Line C](/learn/c1-chaining/) shows the workflow patterns, and [Line D](/learn/d1-first-graph/) builds graphs. If you're unsure, take C first.

```quiz
[{"q":"Every night you turn new reviews into a sentiment score and a chart. What do you build?","o":["A workflow","An agent","Several agents that talk to each other"],"a":0,"why":"The steps are known and never change, so deciding them again each night only adds cost and risk."},
{"q":"What most strongly suggests using an agent?","o":["The task uses a language model","The next step depends on what the last one found","The task needs to be fast"],"a":1,"why":"When the path can't be known in advance, something has to choose it as you go."}]
```
