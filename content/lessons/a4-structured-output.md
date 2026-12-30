---
title: Get data back, not prose
short: Structured output
summary: Ask for a fixed shape, validate it, and ordinary code can take over from there.
minutes: 6
---
Prose is fine for people. The moment your *program* needs the answer, you want named fields with known types. That is **structured output**: you describe a shape, and the reply is checked against it.

This small idea carries most of what follows. Routers, graders and tool calls are all structured output with different names.

```python file=a4_structured_output.py
```

`Literal["billing", "bug", "other"]` does a lot of work here. The category must be one of three strings, so an `if` statement can depend on it. The field descriptions are part of the prompt, so write them with care.

```trace
{"title":"From message to action","nodes":{"msg":[0,0,"Message","human"],"model":[1,0,"Model","model"],"check":[2,0,"Validate"],"code":[2,1,"Your code"]},"edges":["msg>model","model>check","check>model~:error","check>code"],"steps":[["msg>model","The message goes in, along with the shape you want.",{"shape":"category, urgent, summary"}],["model>check","The first reply uses a category that isn't on the list.",{"category":"payments","valid":"no"}],["check>model~","The error goes back to the model, which gets one more try.",{"error":"must be billing, bug or other"}],["model>check","This time it fits.",{"category":"billing","valid":"yes","error":"none"}],["check>code","From here on it is an ordinary object in ordinary code.",{"next":"page the billing team"}]]}
```

The retry in the trace is worth adding yourself for important fields. Many providers can enforce the shape directly, which makes these errors rare.

## Valid is not the same as correct

Validation proves that `category` is one of three words. It does not prove that it is the *right* one. For that you need test cases, covered in [F1](/learn/f1-evals/).

Two habits help:

- **Include an escape value** such as `other` or `null`, so the model isn't forced into a wrong choice.
- **Keep shapes small.** Six clear fields beat thirty. Split big extractions into steps.

```quiz
[{"q":"The output passes validation. What do you know for sure?","o":["The fields have the right names and types","The values are correct","The model understood the message"],"a":0,"why":"A schema checks form. Whether the content is right is a separate question."},
{"q":"Why give a category field an 'other' option?","o":["It makes replies faster","Schemas require at least three options","So odd inputs aren't forced into a wrong category"],"a":2,"why":"Without a way out, the model must pick a wrong label, and your code will trust it."}]
```
