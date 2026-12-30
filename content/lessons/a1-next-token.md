---
title: What a language model actually does
short: Next token
summary: A model scores every possible next piece of text, one gets picked, and the whole thing repeats.
minutes: 6
---
A large language model (LLM) does one job: given some text, it scores what could come next. Everything else, from chat to code to agents, is built by running that job over and over.

The pieces it works with are **tokens**. A token is a short chunk of text, often a word or part of one. "Paris" may be one token, while a rare word can be split into several.

```trace
{"title":"Writing one sentence","nodes":{"text":[0,0,"Text so far","store"],"model":[1,0,"Model","model"],"scores":[2,0,"Scores"],"pick":[1,1,"Pick one"]},"edges":["text>model","model>scores","scores>pick","pick>text"],"steps":[["text","The text so far is turned into tokens.",{"text":"The capital of France is"}],["text>model","All of it goes into the model. The model keeps nothing from last time."],["model>scores","Out comes a score for every token in its vocabulary.",{"top scores":"Paris 92%, the 4%, located 3%"}],["scores>pick","One token is picked. Likely tokens win more often, but not always.",{"picked":"Paris"}],["pick>text","The token is added to the text, and the loop starts again.",{"text":"The capital of France is Paris"}]]}
```

## Temperature: how adventurous the pick is

The scores become probabilities, and **temperature** reshapes them. Low temperature makes the favourite win nearly every time. High temperature gives unlikely tokens a real chance.

```python file=a1_sampling.py
```

At `T=0.2` you will see "Paris" every time. At `T=3.0`, "Lyon" turns up in about one run out of ten. Nothing about the model's knowledge changed. Only the picking did.

## What this explains

- **Why it can be confidently wrong.** The model scores what is *plausible* as a continuation. Nothing in the loop looks up whether it is true.
- **Why two runs differ.** The pick usually involves chance.
- **Why it can't check today's weather.** It has only its training and the text you send. To reach the outside world it needs tools, which is where [Line B](/learn/b1-tool-calling/) begins.

```quiz
[{"q":"A model states a wrong date with total confidence. What is the best explanation?","o":["Its database has an outdated record","It continued the text plausibly, and nothing checked the fact","The temperature was set too low"],"a":1,"why":"The model produces likely continuations. There is no lookup step, so plausible and true can come apart."},
{"q":"You need the same category label for the same input, as often as possible. What do you do with temperature?","o":["Lower it","Raise it","It makes no difference to labels"],"a":0,"why":"A low temperature makes the highest-scoring token win almost every time, so results repeat more often."}]
```
