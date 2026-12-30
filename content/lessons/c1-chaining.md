---
title: Prompt chaining
short: Chaining
summary: Split one hard request into small steps, with a plain-code check between them.
minutes: 5
---
Ask a model to research, outline, write, translate and format in a single prompt and each part gets a little worse. **Chaining** gives each step its own call, and the output of one becomes the input of the next.

```trace
{"title":"Outline, check, write","nodes":{"topic":[0,0,"Topic","human"],"outline":[1,0,"Outline","model"],"gate":[2,0,"Gate"],"write":[2,1,"Write","model"],"stop":[3,0,"Stop early"]},"edges":["topic>outline","outline>gate","gate>write:3 points","gate>stop:otherwise"],"steps":[["topic>outline","The first call only makes an outline.",{"topic":"AI agents"}],["outline>gate","Plain code checks it before anything else is spent.",{"points":"3"}],["gate>write","Three points as requested, so the chain continues.",{"gate":"passed"}],["write","The second call has a single job: follow the outline.",{"post":"An agent is a model in a loop..."}]]}
```

## The gate is the point

```python file=c1_chain.py
```

The check between the calls uses no model. It counts lines. It is free, instant and gives the same verdict every time. A bad outline stops here, not three calls later in a polished article about the wrong thing.

Good gates are cheap facts: a count, a length, a required field, a link that resolves, code that compiles.

## When to split

Split when a step has its own way of failing, or when you want to look at the result in between. Don't split for tidiness: each call adds delay, and context can be lost at each handover. If step 3 needs something from step 1, pass it along explicitly.

```quiz
[{"q":"What makes a good gate?","o":["A larger model that reviews everything","A quick check in code that catches a known failure","A longer prompt in the next step"],"a":1,"why":"Gates should be cheap and predictable. Use a model only for what code can't judge."},
{"q":"Step 3 of your chain ignores the audience you gave in step 1. What is the likely cause?","o":["The audience was never passed on to step 3","Chains can only have two steps","The gate was too strict"],"a":0,"why":"Each call sees only what you send it. Nothing carries over by itself."}]
```
