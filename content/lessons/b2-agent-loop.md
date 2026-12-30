---
title: Build an agent from scratch
short: The agent loop
summary: An agent is a model calling tools in a loop until it is done. You can write one in about 20 lines.
minutes: 8
---
Put a tool call inside a loop and you have an **agent**. The model looks at the situation, picks an action, sees what happened and decides again. Nobody wrote the order of steps in advance.

```trace
{"title":"Where is my order?","nodes":{"q":[0,0,"Question","human"],"model":[1,0,"Model","model"],"tools":[1,1,"Tools","tool"],"done":[2,0,"Answer"]},"edges":["q>model","model>tools~","tools>model~","model>done"],"steps":[["q>model","The message list starts with one entry.",{"messages":"1","known":"email address"}],["model>tools~","It needs an order id first, so it asks for find_order.",{"messages":"2","action":"find_order(email)"}],["tools>model~","The result joins the list.",{"messages":"3","known":"email address, order 812"}],["model>tools~","Now it can track the order. No one scripted this step.",{"messages":"4","action":"track(812)"}],["tools>model~","Another result, and the picture is complete.",{"messages":"5","known":"order 812 is out for delivery"}],["model>done","No tool request this time. That ends the loop.",{"messages":"6","action":"answer"}]]}
```

## The whole thing

```python file=b2_agent_loop.py
```

Read `run_agent` twice. Most agent frameworks are this function with better plumbing around it.

## Three details that matter

**The list is the agent's working memory.** Every request and every result is appended. If a result isn't there, the model doesn't know it happened.

**There are two ways out.** The good one is a reply without tool calls. The other is `max_steps`. Without it, a confused agent can circle for hours at your expense.

**Errors go back to the model.** A failed call becomes a message. Often the next step is a corrected call.

## Try this

Change `track` so it raises `ValueError("order ids look like A-812")`, then run the example with a real model. Watch it read the error and try again. The demo replies are scripted, so they won't adapt.

```quiz
[{"q":"What normally ends an agent's loop?","o":["The tool list is empty","The context window is full","The model replies without asking for a tool"],"a":2,"why":"No tool request means it has its answer. The step limit is only the safety net."},
{"q":"A tool raises an exception. What is usually the best move?","o":["End the run at once","Add the error to the messages and continue","Retry silently until it works"],"a":1,"why":"The model can often fix its own arguments once it sees what went wrong. The step limit stops it trying forever."}]
```
