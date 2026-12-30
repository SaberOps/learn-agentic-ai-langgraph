from langchain_core.tools import tool

from model import call, get_model


@tool
def get_weather(city: str) -> str:
    """Current weather for one city. Use it for any question about weather today."""
    return {"Tunis": "31C, clear"}.get(city, "no data for that city")


print("What the model is told:", get_weather.args)

model = get_model(demo=[call("get_weather", city="Tunis")]).bind_tools([get_weather])
reply = model.invoke("Do I need a jacket in Tunis today?")

for request in reply.tool_calls:  # the model only asks; nothing has run yet
    print("The model asked for:", request["name"], request["args"])
    print("Our code ran it:   ", get_weather.invoke(request["args"]))
