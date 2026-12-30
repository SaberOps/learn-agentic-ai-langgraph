from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    text: str
    tries: int


def shorten(state: State):
    words = state["text"].split()
    return {"text": " ".join(words[: len(words) // 2]), "tries": state["tries"] + 1}


def check(state: State) -> Literal["shorten", "__end__"]:
    if len(state["text"].split()) <= 5 or state["tries"] >= 3:
        return END
    return "shorten"


builder = StateGraph(State)
builder.add_node("shorten", shorten)
builder.add_edge(START, "shorten")
builder.add_conditional_edges("shorten", check)
graph = builder.compile()

start = {"text": "one two three four five six seven eight nine ten eleven twelve", "tries": 0}
for step in graph.stream(start, stream_mode="updates", version="v2"):
    print(step["data"])
