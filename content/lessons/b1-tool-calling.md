---
title: Tools let a model act
short: Tool calling
summary: The model writes a request. Your code decides whether to run it. That gap is where you keep control.
minutes: 7
---
A model can only produce text. **Tool calling** turns that text into action: you describe some functions, the model replies with a request to use one, and *your code* runs it.

The model never executes anything. It fills in a form.

```trace
{"title":"One tool call","nodes":{"you":[0,0,"You","human"],"app":[1,0,"Your code"],"model":[2,0,"Model","model"],"tool":[1,1,"get_weather","tool"]},"edges":["you>app","app>model","model>app~","app>tool","tool>app~"],"steps":[["you>app","A question the model can't answer alone.",{"question":"Do I need a jacket in Tunis?"}],["app>model","Your code sends it with a description of each tool.",{"tools offered":"get_weather(city)"}],["model>app~","The reply is a request, not an answer.",{"request":"get_weather(city=Tunis)"}],["app>tool","Your code checks the request and runs the function.",{"checked":"yes"}],["tool>app~","The result comes back to your code.",{"result":"31C, clear"}],["app>model","The result is added to the messages, and the model is called again."],["model>app~","Now it can answer.",{"answer":"No jacket needed. It's 31C and clear."}]]}
```

## In code

```python file=b1_tool_call.py
```

The `@tool` decorator reads the function's name, type hints and docstring, and that is *all the model knows about it*.

## Write tools for a reader

If a model picks the wrong tool, read your descriptions before you blame the model.

- **Say when to use it**, not only what it does: "Use it for any question about weather today."
- **Few tools, clearly different.** `search_orders` next to `find_orders` is a coin toss.
- **Return what's needed.** Forty fields of raw JSON fill the context window.
- **Return useful errors.** "No order 99. Ids are 3 digits" lets the model correct itself. A stack trace doesn't.

> **Treat arguments as untrusted input.** The model wrote them, perhaps after reading a hostile web page. Validate them as you would a public web form.

```quiz
[{"q":"Who runs the function in a tool call?","o":["The model, on the provider's servers","Your application","The tool's author"],"a":1,"why":"The model returns a name and arguments. Your code chooses to run it, change it or refuse."},
{"q":"The model keeps using search_web for questions about your own docs. What do you try first?","o":["Make the two tool descriptions say when each applies","Switch to a larger model","Add a third search tool"],"a":0,"why":"The description is the model's only guide to the tool. Unclear ones cause most wrong picks."}]
```
