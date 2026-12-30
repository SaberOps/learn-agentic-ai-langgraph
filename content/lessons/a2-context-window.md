---
title: The context window is all the model sees
short: Context window
summary: Models have no memory between calls. What you send is what they know, and there is a limit.
minutes: 6
---
A chat feels continuous, but the model starts fresh on every call. The app creates the illusion by sending the *whole conversation* again each time.

Everything in that call must fit in the **context window**: a maximum number of tokens covering your instructions, the history, any documents and the reply.

```trace
{"title":"Turn three of a chat","nodes":{"you":[0,0,"You","human"],"app":[1,0,"Your app"],"history":[1,1,"History","store"],"model":[2,0,"Model","model"]},"edges":["you>app","history>app","app>model","model>app~"],"steps":[["you>app","You type a short follow-up.",{"new message":"And in winter?"}],["history>app","Alone, that means nothing. The app loads the earlier turns.",{"loaded":"4 earlier messages"}],["app>model","Everything is sent: instructions, history and the new message.",{"tokens sent":"1,850"}],["model>app~","The model answers as if it remembered. It read the transcript a moment ago.",{"tokens sent":"0 (nothing is kept)"}]]}
```

## When the history no longer fits

Long before you hit the hard limit, a bloated context costs more, runs slower and buries the important line among noise. Three ways to handle it:

| Approach | Good for | What you lose |
|---|---|---|
| Drop the oldest messages | Casual chat | Early facts |
| Summarise older turns | Long tasks | Exact wording |
| Store facts, fetch when needed | Months of use | Some simplicity |

The first takes a few lines:

```python file=a2_trim_history.py
```

The system message is always kept. Losing it is a classic bug: the assistant forgets its role halfway through a long chat.

> **Rule of thumb.** Before adding something to the context, ask whether the model could do this step without it. If yes, leave it out.

```quiz
[{"q":"After 60 messages your assistant forgets the user's name, given in message 1. What most likely happened?","o":["The model was retrained","The temperature drifted over time","Your app trimmed the early messages"],"a":2,"why":"The model only sees what is sent. If message 1 is no longer sent, the name is gone for that call."},
{"q":"Why does each turn of a long chat cost more than the last?","o":["The full history is sent again on every turn","Models charge a fee per conversation","Later answers are always longer"],"a":0,"why":"Input tokens include the history, so the bill per turn grows with the conversation."}]
```
