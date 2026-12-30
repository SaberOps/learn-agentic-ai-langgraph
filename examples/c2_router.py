from typing import Literal

from pydantic import BaseModel

from model import get_model


class Route(BaseModel):
    team: Literal["refund", "technical", "human"]


def demo(messages):
    text = messages[-1].content.lower()
    team = "refund" if "money" in text else "technical" if "crash" in text else "human"
    return f'{{"team": "{team}"}}'


router = get_model(demo).with_structured_output(Route)

handlers = {
    "refund": lambda text: "Refund flow: look up the payment, check the policy",
    "technical": lambda text: "Technical flow: search the docs, ask for logs",
    "human": lambda text: "Hand over to a person",
}

for text in ("I want my money back", "The app crashes on login", "I'm your landlord"):
    route = router.invoke(f"Pick the team for this message. Unsure? Pick human.\n\n{text}")
    print(f"{text!r:32} -> {handlers[route.team](text)}")
