from typing import TypedDict

from langgraph.errors import GraphRecursionError
from langgraph.graph import END, START, StateGraph
from langgraph.types import RetryPolicy


class State(TypedDict):
    result: str


attempts = 0


def flaky_api(state: State):
    global attempts
    attempts += 1
    if attempts < 3:
        raise ConnectionError("service unavailable")
    return {"result": f"ok after {attempts} attempts"}


builder = StateGraph(State)
builder.add_node("api", flaky_api, retry_policy=RetryPolicy(max_attempts=3, initial_interval=0.1))
builder.add_edge(START, "api")
builder.add_edge("api", END)
print(builder.compile().invoke({"result": ""}))

# A loop with no way out, stopped by the step limit
stuck = StateGraph(State)
stuck.add_node("again", lambda state: {"result": "still going"})
stuck.add_edge(START, "again")
stuck.add_edge("again", "again")
try:
    stuck.compile().invoke({"result": ""}, {"recursion_limit": 10})
except GraphRecursionError:
    print("stopped a runaway loop after 10 steps")
