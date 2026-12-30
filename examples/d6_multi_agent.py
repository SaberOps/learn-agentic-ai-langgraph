from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from model import get_model


class ResearchState(TypedDict):
    topic: str
    findings: str
    scratch: str  # private: the parent graph never sees this key


class TeamState(TypedDict):
    topic: str
    findings: str
    article: str


searcher = get_model(demo=["raw notes: bees see ultraviolet; petals have UV patterns"])
summarizer = get_model(demo=["Petals carry ultraviolet patterns that guide bees."])
writer = get_model(demo=["Flowers advertise in a colour we cannot see."])


def search(state: ResearchState):
    return {"scratch": searcher.invoke(f"List facts about {state['topic']}").content}


def summarize(state: ResearchState):
    return {"findings": summarizer.invoke(f"One key finding:\n{state['scratch']}").content}


research = StateGraph(ResearchState)
research.add_node("search", search)
research.add_node("summarize", summarize)
research.add_edge(START, "search")
research.add_edge("search", "summarize")
research.add_edge("summarize", END)


def write(state: TeamState):
    return {"article": writer.invoke(f"Write one line from: {state['findings']}").content}


team = StateGraph(TeamState)
team.add_node("research", research.compile())  # a whole graph, used as one node
team.add_node("write", write)
team.add_edge(START, "research")
team.add_edge("research", "write")
team.add_edge("write", END)
graph = team.compile()

for part in graph.stream({"topic": "bees"}, stream_mode="updates", subgraphs=True, version="v2"):
    where = "research > " if part["ns"] else ""
    for node, update in part["data"].items():
        print(f"{where}{node}: {update}")
