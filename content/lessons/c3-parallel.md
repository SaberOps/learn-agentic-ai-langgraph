---
title: Running steps in parallel
short: Parallel
summary: When steps don't depend on each other, run them together and combine the results.
minutes: 5
---
If three checks don't need each other's answers, there is no reason to wait for them one by one. Fan out, then join.

```trace
{"title":"Review a draft three ways","nodes":{"draft":[0,1,"Draft","store"],"facts":[1,0,"Facts","model"],"tone":[1,1,"Tone","model"],"claims":[1,2,"Claims","model"],"join":[2,1,"Combine"]},"edges":["draft>facts","draft>tone","draft>claims","facts>join","tone>join","claims>join"],"steps":[[["draft>facts","draft>tone","draft>claims"],"All three start at the same moment, each with one question.",{"running":"3"}],["tone>join","Tone finishes first.",{"tone":"PASS","running":"2"}],[["facts>join","claims>join"],"The others follow. The slowest one sets the total time.",{"facts":"FAIL: no source","claims":"FAIL: no source","running":"0"}],["join","Plain code combines them: any failure blocks publishing.",{"publish":"no"}]]}
```

## Two uses

**Sectioning** gives each call a different part of the job, as above. A model asked one question answers it better than a model asked three at once.

**Voting** gives several calls the *same* job and compares answers. It suits decisions where a miss is costly, such as flagging unsafe content.

```python file=c3_parallel.py
```

Three half-second checks finish in roughly half a second. You still pay for three calls: parallel saves time, not money.

## Plan the join first

The hard part is rarely the fan-out. Decide in advance:

- What if results disagree? A strict rule ("all must pass") is easier to explain than a clever one.
- What if one branch fails? Choose between failing everything and continuing without it.
- Are you within your provider's rate limit?

```quiz
[{"q":"Which pair can run in parallel?","o":["Write an outline, then write the post from it","Find an order id, then track that order","Check grammar and check facts in the same draft"],"a":2,"why":"Both read the same draft and neither needs the other's result."},
{"q":"You move 4 calls from sequential to parallel. What changes?","o":["It gets about 4 times cheaper","It gets faster, for about the same cost","It gets more accurate"],"a":1,"why":"The same tokens are processed, so the bill stays. Only the waiting overlaps."}]
```
