---
title: Answer from your own documents (RAG)
short: RAG
summary: Find the relevant passages first, then ask the model to answer from those and cite them.
minutes: 7
---
A model hasn't read your company wiki. **Retrieval-augmented generation** (RAG) is the simple fix: search first, paste what you found into the prompt, and ask for an answer based on it.

```trace
{"title":"How long does express take?","nodes":{"q":[0,0,"Question","human"],"search":[1,0,"Retrieve","tool"],"docs":[1,1,"Your docs","store"],"model":[2,0,"Model","model"],"a":[2,1,"Answer + source"]},"edges":["q>search","search>docs~","docs>search~","search>model","model>a"],"steps":[["q>search","The question becomes a search.",{"question":"How long is express shipping?"}],["search>docs~","It is compared with every chunk in the index.",{"chunks searched":"3"}],["docs>search~","The best two come back.",{"retrieved":"shipping.md, returns.md"}],["search>model","They go into the prompt with one rule: answer only from these."],["model>a","The answer names its source, so anyone can check it.",{"answer":"1 day [shipping.md]"}]]}
```

```python file=e2_rag.py
```

To stay free of downloads, the example compares word counts. To upgrade it, replace `embed` with a real embedding model and `similarity` with one for its vectors. The rest of the program stays as it is.

## Chunking

Whole manuals don't fit well, so documents are cut into **chunks**. Too small and a chunk loses its meaning ("It must be unused": *what* must?). Too big and the useful sentence drowns.

Start by cutting at headings, a few hundred words at a time, and put the document title at the top of each chunk. Then look at the results and adjust.

## When answers are wrong, look at retrieval first

Print the retrieved chunks and ask which half failed:

| What you see | Problem | Where to work |
|---|---|---|
| The right passage isn't there | Retrieval | Chunking, hybrid search, more results |
| It's there, the answer is still wrong | Generation | Prompt, fewer distracting chunks |
| The docs don't contain it | Content | Write the page |

Prompt tweaks can't repair a passage that was never found.

```quiz
[{"q":"The bot gives a wrong refund period. The retrieved chunks don't mention refunds. Where do you work?","o":["Retrieval, because the right passage never arrived","The prompt wording","A larger answer model"],"a":0,"why":"The model can't use what it wasn't given. Fix the search before the prompt."},
{"q":"Why ask for a source with each answer?","o":["It makes the model faster","It guarantees the answer is right","People can check the claim against the document"],"a":2,"why":"Citations don't guarantee truth. They make mistakes easy to spot."}]
```
