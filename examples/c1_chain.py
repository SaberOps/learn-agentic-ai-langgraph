from model import get_model

model = get_model(
    demo=[
        "1. What an agent is\n2. The loop\n3. When to stop",
        "An agent is a model in a loop. It picks a tool, reads the result, and stops when done.",
    ]
)


def ask(prompt):
    return model.invoke(prompt).content


def write_post(topic):
    outline = ask(f"Write a 3-point numbered outline for a short post about {topic}.")

    points = [line for line in outline.splitlines() if line[:1].isdigit()]
    if len(points) != 3:  # the gate: plain code, no model
        raise ValueError(f"Expected 3 points, got {len(points)}. Stopping early.")

    return ask(f"Write the post. Follow this outline exactly:\n{outline}")


print(write_post("AI agents"))
