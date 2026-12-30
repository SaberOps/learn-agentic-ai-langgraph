---
title: Test it like you mean it
short: Evals
summary: A small set of real cases tells you whether a change helped. Without one you're guessing.
minutes: 7
---
You change one line of a prompt. The answer you were looking at improves. Did three others get worse? You can't know unless you check them, and checking by hand gets old fast.

An **eval** is a test for a system whose output varies: a set of inputs, a way to score the results and a number you can compare.

```trace
{"title":"Did that change help?","nodes":{"change":[0,0,"Your change","human"],"system":[1,0,"Agent","model"],"cases":[1,1,"Test cases","store"],"score":[2,0,"Score"],"ship":[2,1,"Ship"]},"edges":["change>system","cases>system","system>score","score>change~-2:fix","score>ship"],"steps":[["cases>system","First, a baseline with the current version.",{"version":"1"}],["system>score","This is the number to beat.",{"score":"14 of 20"}],["change>system","You make one change and run the same cases.",{"version":"2"}],["system>score","The total went up, but two old cases broke.",{"score":"16 of 20","newly broken":"2"}],["score>change~-2","Read the two that broke and adjust.",{"version":"3"}],["system>score","Better, and nothing is lost.",{"score":"18 of 20","newly broken":"0"}],["score>ship","Now you ship with evidence."]]}
```

## Start with twenty cases

```python file=f1_evals.py
```

The third case fails because the stand-in assistant only knows the word "refund". A real user would have found that. Now it's in your test set for good.

Twenty real cases today beat a thousand invented ones next month. Take them from actual use, and add every failure you meet.

## Three ways to score

1. **Code.** Exact match, contains, valid schema, right tool called. Use this wherever you can.
2. **A model as judge.** For tone or completeness. Give it a specific question with a yes or no answer, and compare its verdicts with your own on a sample before you trust it.
3. **People.** Slow and valuable. Use them to calibrate the other two.

## For agents, check the path too

An agent can reach the right answer by luck, or after 14 wasted calls. Check the final result first, then which tools ran and how many steps it took. Avoid demanding one exact sequence, since several routes may be fine.

Outputs vary between runs, so run important cases several times. "Passes 9 times out of 10" is a truthful result.

```quiz
[{"q":"A user reports a bad answer. After fixing it, what else do you do?","o":["Lower the temperature everywhere","Delete the old test cases","Add that question to the test cases"],"a":2,"why":"It is now protected: if a later change breaks it again, you will see it."},
{"q":"When should a model do the scoring?","o":["When code can't judge the quality you care about","Always, because it is more accurate","Never"],"a":0,"why":"Code is cheaper and consistent. Keep model judges for things like tone, and check them against people."}]
```
