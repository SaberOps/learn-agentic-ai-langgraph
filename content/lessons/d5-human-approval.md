---
title: Pause for a human
short: Human approval
summary: interrupt() stops a graph mid-run and waits, for minutes or weeks, until someone answers.
minutes: 7
---
Some actions shouldn't happen without a yes: sending, paying, deleting. LangGraph's `interrupt()` pauses the run, saves the state and hands your question to the app. Nothing keeps running while you wait.

```trace
{"title":"Send this email?","nodes":{"draft":[0,0,"draft","store"],"approve":[1,0,"approve"],"send":[2,0,"send","tool"],"person":[1,1,"Person","human"]},"edges":["draft>approve","approve>person~","person>approve~","approve>send"],"steps":[["draft>approve","The graph reaches the approval node.",{"status":"draft"}],["approve>person~","interrupt() stops the run and passes out the question.",{"status":"paused","asks":"Send this email?"}],["person","The state is saved. The server could restart now without losing it.",{"waiting":"3 hours"}],["person>approve~","Someone says yes. The app resumes the same thread.",{"resume":"yes"}],["approve","The node runs again from its first line. This time interrupt() returns the answer.",{"status":"approved","waiting":"done"}],["approve>send","Only now does the email go out.",{"status":"sent"}]]}
```

```python file=d5_human_approval.py
```

You need three things: a checkpointer, a `thread_id`, and the *same* `thread_id` when you resume with `Command(resume=...)`.

## The rule everyone trips over

When a run resumes, the paused node **starts again from its first line**. It doesn't continue from the middle.

```python
def bad(state):
    charge_card(state["amount"])      # runs again on resume!
    interrupt("Send the receipt?")

def good(state):
    interrupt("Charge the card?")
    charge_card(state["amount"])      # runs once, after the answer
```

Keep side effects after the interrupt or, better, in the next node, as the example does.

Also, don't wrap `interrupt()` in a bare `try/except`. It pauses by raising a special exception, and your handler would swallow it.

## Ask well

Show the *exact* action: recipient, amount, full text. "Continue?" trains people to click yes. And ask only when it matters, because twenty approvals a day get no more attention than none.

```quiz
[{"q":"A node charges a card and then calls interrupt(). What happens after the person answers?","o":["The run continues on the line after interrupt()","The node starts over, so the card is charged twice","The whole graph restarts from START"],"a":1,"why":"The paused node runs again from its beginning. Put the charge after the interrupt or in a later node."},
{"q":"You call Command(resume='yes') with a new thread_id. What goes wrong?","o":["There is no paused run in that thread to resume","Nothing, any id works","It approves every waiting thread"],"a":0,"why":"The pause was saved under the original id. A new id is a new, empty thread."}]
```
