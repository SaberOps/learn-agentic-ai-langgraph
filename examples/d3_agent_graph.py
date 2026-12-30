from langchain.agents import create_agent
from langchain_core.tools import tool
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from model import call, get_model


@tool
def multiply(a: float, b: float) -> float:
    """Multiply two numbers exactly."""
    return a * b


script = [call("multiply", a=37, b=48), "37 x 48 = 1776."]
question = {"messages": [{"role": "user", "content": "What is 37 x 48?"}]}

# 1. The loop as a graph you control
model = get_model(script).bind_tools([multiply])


def agent(state: MessagesState):
    return {"messages": [model.invoke(state["messages"])]}


builder = StateGraph(MessagesState)
builder.add_node("agent", agent)
builder.add_node("tools", ToolNode([multiply]))
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", tools_condition)  # "tools" or END
builder.add_edge("tools", "agent")
graph = builder.compile()

for message in graph.invoke(question)["messages"]:
    message.pretty_print()

# 2. The same loop, prebuilt
quick = create_agent(get_model(script), tools=[multiply], system_prompt="Use tools for maths.")
print("\ncreate_agent says:", quick.invoke(question)["messages"][-1].content)
