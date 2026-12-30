---
title: Ship it and keep it running
short: Shipping
summary: Retries, limits, safe repeats and a gradual rollout turn a demo into something people can rely on.
minutes: 7
---
A demo has to work once. A product has to work on a bad day: the model provider is slow, an API is down and someone pastes in a novel.

```trace
{"title":"A bad day, handled","nodes":{"req":[0,0,"Request","human"],"graph":[1,0,"Graph"],"api":[2,0,"Outside API","tool"],"saver":[1,1,"Checkpoint","store"],"reply":[0,1,"Reply"]},"edges":["req>graph","graph>api~","api>graph~","graph>saver","saver>reply"],"steps":[["req>graph","A request comes in and gets a run id.",{"run":"42","attempt":"1"}],["graph>api~","The API is called."],["api>graph~","It fails. That happens.",{"error":"service unavailable"}],["graph>api~","After a short, growing wait it's tried again.",{"attempt":"2"}],["api>graph~","This time it works.",{"error":"none"}],["graph>saver","Progress is saved, so a crash now won't repeat the work.",{"saved":"yes"}],["saver>reply","The user noticed nothing."]]}
```

## Retries and a hard stop

```python file=f4_retries.py
```

By default a `RetryPolicy` retries failures that look temporary, such as connection errors, and doesn't retry ones that look like bugs in your code.

**Retry only what is safe to repeat.** If "create order" times out, did it happen? Send an *idempotency key*, a unique id for the operation, so the other side can recognise a repeat.

## Plan the unhappy paths

- **Timeouts** on every model and tool call.
- **A fallback**: a second model, a cached answer or a clear "try again soon".
- **Budgets** per user and per run, for steps and money.
- **Long jobs in the background.** Return a run id and let the page check progress.

## Version everything together

The prompt, the model name, the tool descriptions and the graph all change behaviour. Keep them in Git and log which version produced each answer. Pin the model version if your provider allows it, and rerun your evals before moving to a new one.

## Roll out gradually

1. Use it yourself for a week.
2. **Shadow mode**: it runs on real requests, but only you see the results.
3. A few percent of users, with an easy way to report a bad answer.
4. Everyone, with traces and evals still running.

## You've reached the end of the line

You can now choose between a workflow and an agent, build either as a graph, connect it to your own data, and test and protect it. The best next step is a small project of your own: pick a chore you do every week and build the *simplest* pattern that handles it.

If something here was unclear, [improve the lesson on GitHub](repo:). That's how this course gets better.

```quiz
[{"q":"A payment call timed out, and you want to retry it. What do you need?","o":["An idempotency key, so a repeat isn't charged twice","A longer prompt","A higher recursion_limit"],"a":0,"why":"After a timeout you can't know if it went through. The key lets the payment service recognise the repeat."},
{"q":"What is shadow mode?","o":["Running the agent with logging turned off","Hiding errors from users","Running it on real requests without showing users the result"],"a":2,"why":"You see how it does on real traffic before anyone depends on it."}]
```
