---
title: Prompts that hold up
short: Prompts
summary: Write instructions like a brief for a capable new colleague, then test them on awkward inputs.
minutes: 7
---
There are no magic words. A good prompt is a good brief: it gives a capable person who knows nothing about your project what they need to do the job.

## Before and after

```text
Summarize this support ticket.
```

This works on the ticket you tried. Then a ticket arrives in Arabic, another is empty, and a third contains an angry essay. A brief that holds up says what to do with them:

```text
You summarise support tickets for engineers who will fix the problem.

Write one sentence, at most 20 words: what is broken, and for whom.
Write in English even if the ticket is not.
If the ticket describes no problem, reply exactly: NO ISSUE

<example>
Ticket: hey, since yesterday the export button does nothing on my iPad :(
Summary: CSV export button unresponsive on iPad since yesterday, one user.
</example>

<ticket>
{ticket}
</ticket>
```

What changed:

1. **Audience and purpose.** "For engineers who will fix it" decides what matters better than a list of rules.
2. **A checkable format.** "At most 20 words" can be tested. "Be concise" can't.
3. **A way out.** Without `NO ISSUE`, the model has to invent a problem.
4. **One real example.** It settles tone and length faster than adjectives do.
5. **Clear edges around the input.** Tags show where the ticket starts and stops. This helps clarity, but it is *not* a security barrier, as [F2](/learn/f2-guardrails/) explains.

```trace
{"title":"Improving a prompt","nodes":{"prompt":[0,0,"Prompt","store"],"model":[1,0,"Model","model"],"cases":[1,1,"10 test inputs","store"],"read":[2,0,"Read outputs","human"]},"edges":["prompt>model","cases>model","model>read","read>prompt~-2"],"steps":[["cases","Collect about ten real inputs, including the ugly ones.",{"cases":"10"}],["prompt>model","Run the current prompt on all of them.",{"prompt":"version 1"}],["model>read","Read every output. Name each failure.",{"passed":"6 of 10","failure":"invents a problem when there is none"}],["read>prompt~-2","Fix the cause of one failure, then run all ten again.",{"prompt":"version 2","passed":"9 of 10"}]]}
```

## Say what to do, and why

"Don't use jargon" leaves the model guessing. "Readers are first-week volunteers, so explain any technical term" gives it a reason, and it can apply that reason to cases you never listed.

```quiz
[{"q":"Your extractor invents an invoice number when the document has none. What is the best first fix?","o":["Write DO NOT HALLUCINATE in capitals","Tell it what to return when the number is missing","Raise the temperature"],"a":1,"why":"The model had no acceptable way to say 'missing'. Give it one, and it can use it."},
{"q":"Which instruction is easiest to test?","o":["Be professional and engaging","Keep it reasonably short","Reply with at most three bullet points"],"a":2,"why":"You can count bullets in code. You can't count 'engaging'."}]
```
