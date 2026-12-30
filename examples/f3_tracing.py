import time
from contextlib import contextmanager

spans = []
PRICE = {"input": 1.00, "output": 5.00}  # made-up dollars per million tokens


@contextmanager
def span(name):
    record = {"name": name, "input": 0, "output": 0}
    start = time.perf_counter()
    try:
        yield record
    finally:
        record["ms"] = (time.perf_counter() - start) * 1000
        spans.append(record)


# One agent run. Input grows because every call resends the history.
for turn, tokens in enumerate([1_200, 2_900, 5_400], start=1):
    with span(f"model call {turn}") as s:
        time.sleep(0.05)
        s["input"], s["output"] = tokens, 150
    if turn < 3:
        with span("tool: search"):
            time.sleep(0.12)

for s in spans:
    cost = (s["input"] * PRICE["input"] + s["output"] * PRICE["output"]) / 1_000_000
    print(f"{s['name']:14} {s['ms']:5.0f} ms  {s['input']:5} in  {s['output']:4} out  ${cost:.5f}")
print("total input tokens:", sum(s["input"] for s in spans))
