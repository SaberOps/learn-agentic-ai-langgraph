---
title: Branches and loops
short: Branches & loops
summary: A conditional edge is a function that names the next node. Point it backwards and you have a loop.
minutes: 6
---
A normal edge always goes to the same place. A **conditional edge** calls your function with the current state, and the function returns the name of the next node.

```trace
{"title":"Shorten until it fits","nodes":{"start":[0,0,"START","end"],"shorten":[1,0,"shorten"],"check":[2,0,"check"],"end":[3,0,"END","end"]},"edges":["start>shorten","shorten>check","check>shorten~2:too long","check>end:fits"],"steps":[["start>shorten","Twelve words go in. The target is five.",{"words":"12","tries":"0"}],["shorten","The node cuts the text in half.",{"words":"6","tries":"1"}],["shorten>check","check reads the state. It changes nothing.",{"check says":"shorten"}],["check>shorten~2","Six is still too many, so it goes round again."],["shorten","Another cut.",{"words":"3","tries":"2"}],["shorten>check","check looks again.",{"check says":"END"}],["check>end","It fits, so the graph ends."]]}
```

`check` is drawn as a box here so you can see the decision. In LangGraph it's a function attached to the edge, not a node.

```python file=d2_branches.py
```

## Notes on the code

- **The return type is useful.** `Literal["shorten", "__end__"]` tells LangGraph the possible targets, so its drawings are right. `END` is just the string `"__end__"`.
- **The function only decides.** To change the state, use a node.
- **`tries` lives in the state.** A loop needs a limit you chose, and the count has to be somewhere the check can see.

LangGraph also has its own step limit, `recursion_limit`, which raises an error when exceeded. Treat it as the emergency brake. Your own counter lets the graph finish gracefully with its best result so far.

## Streaming shows the path

The example uses `stream` in place of `invoke`. With `stream_mode="updates"` you see what each node returned as it happens. It's the quickest way to debug a loop, and `version="v2"` gives every chunk the same shape.

```quiz
[{"q":"What does a conditional edge function return?","o":["An update to the state","True or False only","The name of the next node, or END"],"a":2,"why":"It is a signpost. Updates to the state belong in nodes."},
{"q":"Why keep your own counter when recursion_limit exists?","o":["So the graph can end with a usable result, not an error","Because recursion_limit applies only to agents","Because counters make loops faster"],"a":0,"why":"Hitting recursion_limit raises an exception. Your own limit can route to a proper ending."}]
```
