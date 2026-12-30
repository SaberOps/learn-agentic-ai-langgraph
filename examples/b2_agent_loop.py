from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool

from model import call, get_model


@tool
def find_order(email: str) -> str:
    """Find the latest order id for a customer email."""
    return "order 812"


@tool
def track(order_id: int) -> str:
    """Get the delivery status of an order."""
    return "out for delivery, arriving today"


tools = {t.name: t for t in (find_order, track)}
model = get_model(
    demo=[
        call("find_order", email="amel@example.com"),
        call("track", order_id=812),
        "Order 812 is out for delivery and should arrive today.",
    ]
).bind_tools(list(tools.values()))


def run_agent(question, max_steps=6):
    messages = [HumanMessage(question)]
    for _ in range(max_steps):
        reply = model.invoke(messages)
        messages.append(reply)
        if not reply.tool_calls:
            return reply.content
        for request in reply.tool_calls:
            try:
                result = tools[request["name"]].invoke(request["args"])
            except Exception as error:  # let the model see it and recover
                result = f"Error: {error}"
            print(f"  {request['name']}({request['args']}) -> {result}")
            messages.append(ToolMessage(str(result), tool_call_id=request["id"]))
    return "Stopped: step limit reached."


print(run_agent("Where is my order? I'm amel@example.com"))
