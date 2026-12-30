---
title: Embeddings, or meaning as numbers
short: Embeddings
summary: Turn text into a list of numbers so that similar meanings end up close together.
minutes: 5
---
Search for "laptop won't turn on" and a keyword search misses the page titled "Computer has no power". Not one important word matches, yet the meaning is the same.

An **embedding model** fixes this. It turns text into a list of numbers, a *vector*, placed so that texts with similar meanings land near each other.

```trace
{"title":"Finding the nearest meaning","nodes":{"docs":[0,0,"Documents","store"],"embed":[1,0,"Embedding model","model"],"index":[2,0,"Vector index","store"],"query":[1,1,"Query","human"],"hits":[2,1,"Closest"]},"edges":["docs>embed","embed>index","query>embed","index>hits"],"steps":[["docs>embed","Once, in advance: every document goes through the model.",{"documents":"4"}],["embed>index","Each becomes a vector, and they are stored together.",{"index":"4 vectors"}],["query>embed","At question time, the query goes through the same model.",{"query":"a small pet","vector":"[0.8, 0.1, 0.1]"}],["index>hits","The index returns the vectors that point the same way.",{"closest":"kitten 0.99, tiger 0.82"}]]}
```

## See it with three numbers

Real embeddings have hundreds or thousands of dimensions with no readable names. This toy has three, so you can follow the sums:

```python file=e1_similarity.py
```

**Cosine similarity** compares the *direction* of two vectors. Same direction gives 1, unrelated gives about 0.

## What to know before you use them

- **Use one model for everything.** Vectors from different embedding models can't be compared. Changing model means embedding all documents again.
- **Close isn't the same as correct.** "Returns are free" and "Returns are not free" sit very near each other.
- **Exact terms are a weak spot.** For error codes, names and part numbers, keyword search often wins. Many systems run both, which is called *hybrid search*.
- **You may not need a vector database.** For a few thousand items, a list in memory is fast enough.

```quiz
[{"q":"Users search for part numbers like 'XR-4471' and get wrong parts. What should you add?","o":["More vector dimensions","Keyword search beside the vector search","A higher temperature"],"a":1,"why":"Embeddings capture meaning, and a part number has little. Exact matching handles it."},
{"q":"You switch to a new embedding model. What must you do?","o":["Only embed new documents with it","Nothing, vectors are standard","Embed every stored document again"],"a":2,"why":"Each model has its own space. Distances between two models' vectors mean nothing."}]
```
