---
title: Short-term and long-term memory
short: Memory
summary: Two different problems share one word. One is the current thread, the other is what outlives it.
minutes: 6
---
"The agent should remember" can mean two things, and they need different solutions.

| | Short-term | Long-term |
|---|---|---|
| Holds | This conversation | Facts across conversations |
| Lives in | The message list | A file or database |
| Main risk | Grows too large | Goes stale or wrong |
| In LangGraph | Checkpointer ([D4](/learn/d4-persistence/)) | Store |

```trace
{"title":"A fact that survives","nodes":{"chat1":[0,0,"Monday chat","human"],"agent":[1,0,"Agent","model"],"store":[1,1,"Long-term store","store"],"chat2":[2,0,"Friday chat","human"]},"edges":["chat1>agent","agent>store~","store>agent~","chat2>agent"],"steps":[["chat1>agent","Amel mentions an allergy while asking for a recipe.",{"thread":"monday","messages":"8"}],["agent>store~","The agent saves the fact, not the conversation.",{"stored":"allergy: peanuts"}],["chat2>agent","Friday is a new thread with an empty message list.",{"thread":"friday","messages":"1"}],["store>agent~","Before answering, the app loads what it knows about Amel.",{"messages":"1 + known facts"}],["agent","The dinner suggestion contains no peanuts.",{"suggestion":"sesame noodles"}]]}
```

## The simplest version that works

```python file=b3_memory.py
```

A plain key-value store covers many products. Reach for semantic search over memories ([E1](/learn/e1-embeddings/)) only when there are too many facts to load every time.

## Decide what deserves saving

Saving everything makes a memory that is mostly noise. Good candidates are stable, reusable and expensive to ask for again: preferences, constraints, decisions.

Then plan for the awkward parts early:

- **Updates.** "I moved to Sfax" must replace the old city, not sit beside it.
- **Visibility.** Let people see and delete what is stored about them.
- **Separation.** Key every read by user. One missing filter leaks one person's life to another.

```quiz
[{"q":"A user returns after a month and expects the app to know their dietary needs. Which memory is that?","o":["Long-term, stored outside the conversation","Short-term, in the message list","The model's training data"],"a":0,"why":"It has to survive the end of a thread, so it needs its own storage."},
{"q":"Which is the best thing to save?","o":["The full transcript of every chat","That the user said 'thanks' twice","That the user writes code in Kotlin"],"a":2,"why":"It is stable and changes future answers. Transcripts are mostly noise."}]
```
