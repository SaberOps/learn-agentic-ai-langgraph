from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from model import get_model

library = {
    "refund time": "Refunds reach your bank in 5 working days.",
    "returns": "Items can be returned within 30 days.",
}
grader = get_model(demo=["no", "yes"])
rewriter = get_model(demo=["refund time"])
writer = get_model(demo=["Refunds reach your bank in 5 working days."])


class State(TypedDict):
    question: str
    query: str
    passage: str
    tries: int


def search(state: State):
    query = state.get("query") or state["question"]
    return {"passage": library.get(query, "nothing found"), "tries": state["tries"] + 1}


def rewrite(state: State):
    prompt = f"Known topics: {list(library)}. Best topic for: {state['question']}"
    return {"query": rewriter.invoke(prompt).content}


def answer(state: State):
    prompt = f"Answer from this only: {state['passage']}\n\n{state['question']}"
    print("answer:", writer.invoke(prompt).content)


def grade(state: State):
    prompt = f"Does this passage answer the question? yes or no.\n{state}"
    relevant = grader.invoke(prompt).content.lower().startswith("yes")
    return "answer" if relevant or state["tries"] >= 3 else "rewrite"


builder = StateGraph(State)
for node in (search, rewrite, answer):
    builder.add_node(node.__name__, node)
builder.add_edge(START, "search")
builder.add_conditional_edges("search", grade, ["answer", "rewrite"])
builder.add_edge("rewrite", "search")
builder.add_edge("answer", END)

start = {"question": "When do I get my money back?", "tries": 0}
for step in builder.compile().stream(start, stream_mode="updates", version="v2"):
    print(step["data"])
