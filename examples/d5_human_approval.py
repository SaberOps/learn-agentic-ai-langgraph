from typing import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class State(TypedDict):
    to: str
    body: str
    status: str


def approve(state: State):
    answer = interrupt({"question": "Send this email?", "to": state["to"], "body": state["body"]})
    return {"status": "approved" if answer == "yes" else "rejected"}


def send(state: State):
    print("...sending to", state["to"])  # the side effect sits after the approval
    return {"status": "sent"}


builder = StateGraph(State)
builder.add_node("approve", approve)
builder.add_node("send", send)
builder.add_edge(START, "approve")
builder.add_conditional_edges("approve", lambda s: "send" if s["status"] == "approved" else END)
builder.add_edge("send", END)
graph = builder.compile(checkpointer=InMemorySaver())

thread = {"configurable": {"thread_id": "email-1"}}
draft = {"to": "team@example.com", "body": "Ship it on Monday.", "status": "draft"}

paused = graph.invoke(draft, thread, version="v2")
print("Paused with:", paused.interrupts[0].value)

# Minutes or days later, same thread_id
done = graph.invoke(Command(resume="yes"), thread, version="v2")
print("Finished as:", done.value["status"])
