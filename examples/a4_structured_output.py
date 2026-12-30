from typing import Literal

from pydantic import BaseModel, Field

from model import get_model


class Ticket(BaseModel):
    category: Literal["billing", "bug", "other"]
    urgent: bool = Field(description="True only if the customer is blocked right now")
    summary: str = Field(description="One sentence, under 15 words")


model = get_model(
    demo=['{"category": "billing", "urgent": true, "summary": "Charged twice, card now blocked."}']
)
reader = model.with_structured_output(Ticket)

ticket = reader.invoke("I was charged twice and now my card is blocked!!")

print(ticket)
if ticket.urgent:  # ordinary code can branch on it
    print("-> paging the on-call", ticket.category, "team")
