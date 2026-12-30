from operator import add
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    topic: str
    draft: str
    log: Annotated[list[str], add]  # reducer: new items are appended


def plan(state: State):
    return {"log": [f"planned {state['topic']}"]}


def write(state: State):
    return {"draft": f"A short note about {state['topic']}.", "log": ["wrote draft"]}


builder = StateGraph(State)
builder.add_node("plan", plan)
builder.add_node("write", write)
builder.add_edge(START, "plan")
builder.add_edge("plan", "write")
builder.add_edge("write", END)
graph = builder.compile()

print(graph.invoke({"topic": "tides", "log": []}))
print(graph.get_graph().draw_mermaid())
