---
title: Critics and orchestrators
short: Critic loops
summary: "Two stronger patterns: one model improves another's work, or splits up a job it couldn't plan in advance."
minutes: 7
---
## Evaluator-optimizer: write, judge, repeat

One call writes, a second judges against clear criteria, and the feedback goes into the next attempt.

```trace
{"title":"Write until it's clear","nodes":{"task":[0,0,"Task","human"],"writer":[1,0,"Writer","model"],"critic":[2,0,"Critic","model"],"done":[2,1,"Done"]},"edges":["task>writer","writer>critic~","critic>writer~:feedback","critic>done"],"steps":[["task>writer","The writer gets the task.",{"attempt":"1"}],["writer>critic~","The first draft is full of buzzwords.",{"draft":"Our tool leverages synergies..."}],["critic>writer~","The critic says what is wrong, not just that it's wrong.",{"feedback":"Vague. Say what it does."}],["writer>critic~","The second draft uses the feedback.",{"attempt":"2","draft":"Turns meeting notes into a task list"}],["critic>done","Good enough. The loop ends before its limit of 3.",{"feedback":"Clear and concrete"}]]}
```

```python file=c4_evaluator.py
```

It works when two things are true: a person's feedback would clearly improve the draft, and a model can give that kind of feedback. If your criteria are "make it better", the loop goes round without getting anywhere.

Prefer real checks where you have them. A test suite, a compiler or a link checker makes a better critic than any model.

## Orchestrator-workers: plan at run time

In [C3](/learn/c3-parallel/) you fixed the three branches in advance. Sometimes you can't: "update the docs for this change" may touch two files or twenty. An **orchestrator** reads the task and writes the list of subtasks. **Workers** do one each, and a final step merges the results.

```text
orchestrator  ->  ["update README", "fix config example", "add changelog line"]
workers       ->  one call per item, in parallel
merge         ->  check for conflicts, produce the final change
```

It's one step short of an agent: the model picks the *subtasks*, but your code still controls the *shape*. Cap the number of subtasks, or a vague request turns into fifty workers.

## The patterns so far

| Pattern | Who decides the path? |
|---|---|
| Chain | You, fully |
| Router | The model picks one of your paths |
| Parallel | You, with several paths at once |
| Evaluator | The model decides when to stop |
| Orchestrator | The model decides the subtasks |
| Agent | The model decides every step |

Start at the top of the table, and move down only when the simpler pattern fails on real inputs.

```quiz
[{"q":"When is an evaluator loop a poor choice?","o":["When you can't say what 'better' means","When the first draft is usually weak","When tests can check the result"],"a":0,"why":"Without clear criteria the critic's feedback is noise, and more rounds add only cost."},
{"q":"How does an orchestrator differ from fixed parallel branches?","o":["It uses only one model call","It chooses the subtasks after reading the task","It never needs a merge step"],"a":1,"why":"Parallel branches are written in advance. An orchestrator creates them for each task."}]
```
