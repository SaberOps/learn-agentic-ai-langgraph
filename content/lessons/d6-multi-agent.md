---
title: Several agents, one graph
short: Multi-agent
summary: Put a whole graph inside a node to keep each specialist's context small and separate.
minutes: 7
---
A compiled graph can be used as a node in another graph. That makes it a **subgraph**, and it's the basis of most multi-agent systems.

The benefit is less about "teamwork" than about **context**. A researcher may read 40 pages. The writer needs the one paragraph that came out.

```trace
{"title":"Research, then write","nodes":{"start":[0,0,"START","end"],"search":[1,0,"search","model"],"sum":[2,0,"summarize","model"],"write":[2,1,"write","model"],"end":[1,1,"END","end"]},"edges":["start>search","search>sum","sum>write","write>end"],"groups":[["research subgraph",["search","sum"]]],"steps":[["start>search","The team graph enters the research subgraph.",{"topic":"bees"}],["search","Raw notes pile up in a private key.",{"scratch (private)":"dozens of raw notes"}],["search>sum","The summary boils them down to one finding.",{"findings":"UV patterns guide bees"}],["sum>write","Leaving the subgraph, only shared keys pass through.",{"scratch (private)":"left behind"}],["write>end","The writer works from one clean sentence.",{"article":"Flowers advertise in a colour we cannot see."}]]}
```

```python file=d6_multi_agent.py
```

`findings` is in both state types, so it crosses the border. `scratch` is only in `ResearchState`, so the team never sees it. With `subgraphs=True` the stream also shows what happens inside.

## Common shapes

- **Pipeline.** Fixed order, as above. The easiest to test.
- **Supervisor.** One agent delegates to specialists, often by calling them as *tools*, and writes the final answer.
- **Handoff.** Agents pass the conversation to each other, as when support transfers you to billing.

## Should you?

More agents mean more calls, more delay and more places to lose information. Try one agent with better tools first. Split when:

- one context gets crowded with material only one step needs,
- parts can truly run at the same time, or
- parts need different permissions, such as one that reads the web and one that can write to your database.

Whatever crosses the border must be complete. "I found the issue, please fix it" is useless to an agent that can't see what you found.

```quiz
[{"q":"What is the strongest reason to split work between agents?","o":["Agents with job titles write better","Each can work with a small, relevant context","It always lowers cost"],"a":1,"why":"Separation keeps one step's clutter out of the next. Titles alone change little, and cost usually rises."},
{"q":"In the example, why can't the writer see 'scratch'?","o":["The team state doesn't have that key","LangGraph deletes long strings","The writer ran before the research"],"a":0,"why":"Only keys that both states share pass between parent and subgraph."}]
```
