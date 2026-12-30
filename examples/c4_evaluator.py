from pydantic import BaseModel

from model import get_model


class Review(BaseModel):
    good_enough: bool
    feedback: str


writer = get_model(
    demo=[
        "Our tool leverages synergies to empower users.",
        "Our tool turns meeting notes into a task list in one click.",
    ]
)
critic = get_model(
    demo=[
        '{"good_enough": false, "feedback": "Vague. Say what it does."}',
        '{"good_enough": true, "feedback": "Clear and concrete."}',
    ]
).with_structured_output(Review)

task = "One sentence describing our meeting-notes tool."
draft = writer.invoke(task).content

for attempt in range(1, 4):  # never loop without a limit
    review = critic.invoke(f"Is this specific and free of jargon?\n\n{draft}")
    print(f"{attempt}. {draft}\n   {review.feedback}")
    if review.good_enough:
        break
    draft = writer.invoke(f"{task}\nLast try: {draft}\nFix this: {review.feedback}").content
