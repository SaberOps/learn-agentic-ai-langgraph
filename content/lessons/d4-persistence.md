---
title: Saved progress and threads
short: Persistence
summary: A checkpointer saves the state after each step, so a run can be continued, inspected or resumed.
minutes: 6
---
Without help, a graph forgets everything when `invoke` returns. Pass a **checkpointer** to `compile` and LangGraph saves the state at every step under a **thread id** that you choose.

```trace
{"title":"Two people, two threads","nodes":{"amel":[0,0,"Amel","human"],"omar":[0,1,"Omar","human"],"graph":[1,0.5,"Graph"],"saver":[2,0.5,"Checkpointer","store"]},"edges":["amel>graph","omar>graph","graph>saver~","saver>graph~"],"steps":[["amel>graph","Amel's first call names her thread.",{"thread_id":"amel","notes":"[buy flour]"}],["graph>saver~","The state is saved after each step.",{"saved":"amel"}],["omar>graph","Omar uses the same graph with another id.",{"thread_id":"omar","notes":"[call mum]"}],["graph>saver~","His state is stored separately.",{"saved":"amel, omar"}],["amel>graph","Amel returns and sends only her new note.",{"thread_id":"amel","notes":"[bake bread]"}],["saver>graph~","Her earlier state is loaded first, and the reducer appends.",{"notes":"[buy flour, bake bread]"}]]}
```

```python file=d4_persistence.py
```

The example's node also adds a note of its own, which the trace leaves out. That is why the printed list is longer.

## Pick a checkpointer

| Checkpointer | Use it for |
|---|---|
| `InMemorySaver` | Tests and first experiments. Gone on restart |
| `SqliteSaver` | One machine, small projects |
| `PostgresSaver` | Production with several servers |

Only the line that creates it changes. The graph stays the same.

## What you gain

- **Conversations.** Each chat is a thread. Send only the new message.
- **Recovery.** After a crash, continue from the last saved step.
- **Inspection.** `get_state` shows where a thread is now, and `get_state_history` lists every checkpoint.
- **Pausing.** Waiting for a person needs saved state. That's the [next stop](/learn/d5-human-approval/).

> **Thread ids are not passwords.** Check that the signed-in user owns a thread before loading it. An id taken straight from a URL lets anyone read anyone's chat.

```quiz
[{"q":"Two users see each other's messages. What is the most likely mistake?","o":["The model shares memory between users","SQLite can hold only one user","Both use the same thread_id"],"a":2,"why":"State is stored per thread id. The same id means the same conversation."},
{"q":"Your chat forgets everything whenever the server restarts. Which checkpointer are you probably using?","o":["PostgresSaver","InMemorySaver","SqliteSaver with a file"],"a":1,"why":"It keeps checkpoints in RAM, which a restart clears."}]
```
