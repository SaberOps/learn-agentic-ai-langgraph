import time
from concurrent.futures import ThreadPoolExecutor

from model import get_model


def demo(messages):
    time.sleep(0.5)  # pretend the model takes a moment
    return "PASS" if "tone" in messages[-1].content else "FAIL: no source given"


model = get_model(demo)
draft = "Our app makes teams 40% faster."
checks = {
    "facts": "Does every number have a source?",
    "tone": "Is the tone friendly?",
    "claims": "Is any claim something we cannot prove?",
}


def review(item):
    name, question = item
    prompt = f"{question} Answer PASS or FAIL: reason.\n\n{draft}\n\n(check: {name})"
    return name, model.invoke(prompt).content


start = time.perf_counter()
with ThreadPoolExecutor() as pool:
    results = dict(pool.map(review, checks.items()))

for name, verdict in results.items():
    print(f"{name:7} {verdict}")
print("Publish:", all(v.startswith("PASS") for v in results.values()))
print(f"{len(checks)} checks in {time.perf_counter() - start:.1f}s")
