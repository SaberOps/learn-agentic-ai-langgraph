import sqlite3
from operator import add
from typing import Annotated, TypedDict

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    notes: Annotated[list[str], add]


def count(state: State):
    return {"notes": [f"(I now hold {len(state['notes'])} notes)"]}


builder = StateGraph(State)
builder.add_node("count", count)
builder.add_edge(START, "count")
builder.add_edge("count", END)

# Use a file name instead of :memory: and the thread survives a restart
saver = SqliteSaver(sqlite3.connect(":memory:", check_same_thread=False))
graph = builder.compile(checkpointer=saver)

amel = {"configurable": {"thread_id": "amel"}}
omar = {"configurable": {"thread_id": "omar"}}

graph.invoke({"notes": ["buy flour"]}, amel)
graph.invoke({"notes": ["call mum"]}, omar)
graph.invoke({"notes": ["bake bread"]}, amel)

print("amel:", graph.get_state(amel).values["notes"])
print("omar:", graph.get_state(omar).values["notes"])
print("checkpoints saved for amel:", len(list(graph.get_state_history(amel))))
