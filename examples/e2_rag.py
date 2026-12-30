import math
import re
from collections import Counter

from model import get_model

docs = {
    "returns.md": "You can return an item within 30 days. The item must be unused.",
    "shipping.md": "Standard shipping takes 3 to 5 days. Express shipping takes 1 day.",
    "warranty.md": "Every lamp has a 2 year warranty against electrical faults.",
}


def embed(text):  # stand-in: word counts. Swap in a real embedding model here
    return Counter(re.findall(r"[a-z0-9]+", text.lower()))


def similarity(a, b):
    dot = sum(a[w] * b[w] for w in a)
    size = lambda v: math.sqrt(sum(n * n for n in v.values()))
    return dot / (size(a) * size(b) or 1)


index = {name: embed(text) for name, text in docs.items()}


def retrieve(question, k=2):
    q = embed(question)
    return sorted(index, key=lambda name: similarity(q, index[name]), reverse=True)[:k]


question = "How many days does express shipping take?"
sources = retrieve(question)
context = "\n".join(f"[{name}] {docs[name]}" for name in sources)
prompt = (
    "Answer only from the sources and cite the file name. "
    f"If the answer is not there, say you don't know.\n\n{context}\n\nQuestion: {question}"
)

model = get_model(demo=["Express shipping takes 1 day [shipping.md]."])
print("retrieved:", sources)
print(model.invoke(prompt).content)
