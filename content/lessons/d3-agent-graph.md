---
title: An agent as a graph
short: Agent as a graph
summary: Two nodes and one conditional edge rebuild the agent loop, and now you can change it.
minutes: 7
---
In [B2](/learn/b2-agent-loop/) you wrote an agent with a `for` loop. As a graph it has two nodes, `agent` and `tools`, and an edge that asks: did the model request a tool?

```trace
{"title":"What is 37 x 48?","nodes":{"start":[0,0,"START","end"],"agent":[1,0,"agent","model"],"tools":[1,1,"tools","tool"],"end":[2,0,"END","end"]},"edges":["start>agent","agent>tools~","tools>agent~","agent>end"],"steps":[["start>agent","The question enters as the first message.",{"messages":"1 (human)"}],["agent>tools~","The reply contains a tool call, so tools_condition picks 'tools'.",{"messages":"2 (+ AI: multiply)"}],["tools>agent~","ToolNode runs it and appends the result.",{"messages":"3 (+ tool: 1776.0)"}],["agent>end","No tool call this time, so tools_condition picks END.",{"messages":"4 (+ AI: 1776)"}]]}
```

## Two ways to write it

```python file=d3_agent_graph.py
```

**Part 1** spells out the graph. `ToolNode` runs whatever tools the last message asked for, and `tools_condition` is the ready-made edge.

**Part 2** uses `create_agent` from LangChain, which builds the same kind of loop on LangGraph for you.

## Which one to use

Start with `create_agent`. It covers the plain loop and can be extended with *middleware*, for example to add approvals or summarise long histories.

Write the graph yourself when the *shape* is different: a fixed step before the agent, a check after it, or two agents that take turns. Since an agent is itself a graph, you can also use one as a single node in a bigger one, as in [D6](/learn/d6-multi-agent/).

> **Older tutorials** often import `create_react_agent` from `langgraph.prebuilt`. For new projects use `create_agent` from `langchain.agents`.

```quiz
[{"q":"What does tools_condition look at?","o":["The number of tools you have","Whether the last message contains tool calls","The time since the last call"],"a":1,"why":"Tool calls in the last message lead to the tools node. Otherwise the graph ends."},
{"q":"You need a plain question-and-tools assistant. Where do you start?","o":["create_agent","A custom StateGraph with six nodes","Two agents that check each other"],"a":0,"why":"It already is that loop. Move to a custom graph when you need another shape."}]
```
