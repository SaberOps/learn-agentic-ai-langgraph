---
title: See what it did, and what it cost
short: Tracing & cost
summary: Record each step of a run and you can explain slow answers, odd answers and big bills.
minutes: 6
---
When ordinary code fails, you read the stack trace. When an agent gives a strange answer, there's no error at all. You need a record of what it saw and did at every step: a **trace**, made of timed pieces called **spans**.

```trace
{"title":"One run, five spans","nodes":{"run":[0,0,"Run","human"],"m1":[1,0,"Model call 1","model"],"t1":[2,0,"search","tool"],"m2":[2,1,"Model call 2","model"],"t2":[1,1,"search","tool"],"m3":[0,1,"Model call 3","model"]},"edges":["run>m1","m1>t1","t1>m2","m2>t2","t2>m3"],"steps":[["run>m1","The first call is small.",{"input tokens":"1,200","total":"1,200"}],["m1>t1","The search result will be added to the messages.",{"slowest so far":"search"}],["t1>m2","The second call sends everything again, plus the result.",{"input tokens":"2,900","total":"4,100"}],["m2>t2","Another search. Was it needed? The trace lets you ask."],["t2>m3","The third call is the largest of all.",{"input tokens":"5,400","total":"9,500"}]]}
```

## The numbers in code

```python file=f3_tracing.py
```

The prices are invented for the example, so check your provider's real ones. The pattern is real, though: **input grows with every step**, because the whole history is resent. A 20-step agent costs far more than twice a 10-step one.

## Make it cheaper and faster

Try these in order, measuring as you go:

1. **Fewer steps.** Can one better tool replace three calls?
2. **Shorter context.** Trim long tool results. This is often the biggest saving.
3. **Prompt caching.** Many providers charge less for a repeated beginning. Keep fixed instructions first and changing parts last.
4. **A smaller model for easy steps**, such as routing.
5. **Parallel calls** for independent work, and streaming so people see progress.

Run your evals after each change. A cheaper wrong answer isn't a saving.

## Tools for this

You don't have to build a viewer. LangSmith integrates with LangGraph, Langfuse and Arize Phoenix can be self-hosted, and OpenTelemetry is the common standard underneath many of them. Traces contain what your users typed, so decide who may read them and when they're deleted.

```quiz
[{"q":"Why does the tenth step of an agent usually cost more than the first?","o":["Providers raise prices during long runs","It resends everything from the nine steps before","Later tools are slower"],"a":1,"why":"Each call includes the full history, so its input keeps growing."},
{"q":"The final answer is wrong and no error was raised. Where do you look first?","o":["The server's CPU usage","The model's release notes","The trace, to see what the model was given at each step"],"a":2,"why":"Most odd answers make sense once you see what was in, or missing from, the context."}]
```
