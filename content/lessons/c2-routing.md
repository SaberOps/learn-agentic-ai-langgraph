---
title: Routing
short: Routing
summary: Classify first, then send each request to a path built for it.
minutes: 5
---
One prompt that handles refunds, bug reports and sales questions becomes a page of "if the user asks about…". Improve one case and another gets worse. A **router** splits them: a small first call picks the path, and each path stays simple.

```trace
{"title":"Three messages, three paths","nodes":{"msg":[0,1,"Message","human"],"router":[1,1,"Router","model"],"refund":[2,0,"Refund flow"],"tech":[2,1,"Tech flow"],"human":[2,2,"A person","human"]},"edges":["msg>router","router>refund","router>tech","router>human"],"steps":[["msg>router","The router has one small question to answer.",{"message":"I want my money back"}],["router>refund","It picks from a fixed list.",{"team":"refund"}],["msg>router","Another message arrives.",{"message":"The app crashes on login","team":"?"}],["router>tech","Different path, different prompt, different tools.",{"team":"technical"}],["msg>router","And one that fits nothing.",{"message":"I'm your landlord","team":"?"}],["router>human","The escape route earns its place.",{"team":"human"}]]}
```

## In code

```python file=c2_router.py
```

It's structured output from [A4](/learn/a4-structured-output/) plus a dictionary. The `Literal` type guarantees that the lookup never meets a team that doesn't exist.

## Why routers pay off

- **Cost.** Easy requests can go to a small, cheap model and hard ones to a strong model.
- **Safety.** The refund path has the refund tool. The others don't, so they can't misuse it.
- **Testing.** Collect 50 messages, label them by hand and measure how often the router agrees with you.

If your categories can be told apart by a keyword, a button or a URL, use that instead. The best router is often a menu.

```quiz
[{"q":"Your router sometimes sends odd messages to 'refund'. What is the best first change?","o":["Remove the refund path","Let it write any category name it likes","Add a path for 'none of these' and say when to use it"],"a":2,"why":"With no honest option for odd messages, the router has to choose a wrong one."},
{"q":"How does routing reduce risk?","o":["Each path only gets the tools it needs","The router checks every fact","Routers can't make mistakes"],"a":0,"why":"A path that never had the refund tool can't issue a refund, whatever the message says."}]
```
