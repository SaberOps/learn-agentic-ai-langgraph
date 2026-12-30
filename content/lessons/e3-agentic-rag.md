---
title: RAG that checks itself
short: Agentic RAG
summary: Judge what came back, and if it doesn't help, search again with better words.
minutes: 6
---
Plain RAG searches once and answers with whatever came back, useful or not. **Agentic RAG** adds a decision: *is this good enough to answer from?* If not, rewrite the query and try again.

```trace
{"title":"When do I get my money back?","nodes":{"start":[0,0,"START","end"],"search":[1,0,"search","tool"],"grade":[2,0,"grade","model"],"rewrite":[1,1,"rewrite","model"],"answer":[2,1,"answer","model"]},"edges":["start>search","search>grade","grade>rewrite:no","rewrite>search","grade>answer:yes"],"steps":[["start>search","The user's own words are the first query.",{"query":"When do I get my money back?","tries":"1"}],["search>grade","The docs say 'refund', not 'money back'.",{"passage":"nothing found"}],["grade>rewrite","The grader sees that this can't answer the question.",{"relevant":"no"}],["rewrite>search","The query is rewritten in the docs' vocabulary.",{"query":"refund time","tries":"2"}],["search>grade","Now there is a match.",{"passage":"Refunds take 5 working days","relevant":"yes"}],["grade>answer","The answer is written from a passage that fits.",{"answer":"5 working days"}]]}
```

Everything here is familiar: a conditional edge and a loop with a limit, from [D2](/learn/d2-branches-loops/).

```python file=e3_agentic_rag.py
```

## When the limit is reached

After three tries the example answers anyway, using its last passage. In a real product add a third route that says "I couldn't find this in our docs". An honest gap beats a fluent guess, and logging those gaps tells you which pages to write.

## The other approach: search as a tool

You can also give an agent a `search_docs` tool and let it decide when and how often to search. That's more flexible for questions with several parts, such as "compare our 2025 and 2026 refund policies". The graph above is more predictable. Use the graph for a help desk and the agent for research.

Both cost more and take longer than plain RAG. Measure how often the first search already succeeds. If it's 95%, improve the search before you add a loop.

```quiz
[{"q":"What does agentic RAG add to plain RAG?","o":["A larger set of documents","A decision on whether to search again","An answer without any retrieval"],"a":1,"why":"The new part is judging the results and acting on that judgement."},
{"q":"Three searches found nothing useful. What should a help bot do?","o":["Say it couldn't find an answer in the docs","Answer from general knowledge without saying so","Keep searching until something matches"],"a":0,"why":"Admitting the gap keeps trust, and it shows you which page is missing."}]
```
