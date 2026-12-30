# Nodes & Edges: learn agentic AI and LangGraph for free

A free, open-source course on **AI agents, agentic workflows, LangGraph, RAG and MCP**. 26 short lessons with step-through diagrams, quizzes and Python you can run without an API key.

**[Open the course](https://learn-agentic-ai-langgraph.netlify.app)** · [Graph builder](https://learn-agentic-ai-langgraph.netlify.app/playground/) · [Glossary](https://learn-agentic-ai-langgraph.netlify.app/glossary/)

[![Map of the course: six lines and 26 lessons](src/assets/social.png)](https://learn-agentic-ai-langgraph.netlify.app)

## What you get

- **26 lessons in plain English**, from how a language model works to running agents in production.
- **Diagrams you step through**, with the state shown beside them as it changes.
- **A graph builder.** Draw a graph in the browser, run it and copy working LangGraph code.
- **23 Python examples** that run with no model, no key and no cost.
- **No account, ads, tracking or paid tier.** Progress is stored in your own browser.

## Run the examples

```bash
cd examples
pip install -r requirements.txt
python b2_agent_loop.py
```

You need Python 3.11 or newer. Examples that use a model play back scripted replies by default, so you can study the control flow straight away. For real replies at no cost, install [Ollama](https://ollama.com), pull a model that supports tool calling and set `MODEL`:

```bash
ollama pull qwen3:4b
MODEL=ollama:qwen3:4b python b2_agent_loop.py
```

In PowerShell, run `$env:MODEL = "ollama:qwen3:4b"` first.

## Lessons

### A. Foundations

What a language model does, what it can see, and how to get reliable output from it.

| | Lesson | In short |
|---|---|---|
| A1 | [What a language model actually does](https://learn-agentic-ai-langgraph.netlify.app/learn/a1-next-token/) | A model scores every possible next piece of text, one gets picked, and the whole thing repeats. |
| A2 | [The context window is all the model sees](https://learn-agentic-ai-langgraph.netlify.app/learn/a2-context-window/) | Models have no memory between calls. What you send is what they know, and there is a limit. |
| A3 | [Prompts that hold up](https://learn-agentic-ai-langgraph.netlify.app/learn/a3-prompts/) | Write instructions like a brief for a capable new colleague, then test them on awkward inputs. |
| A4 | [Get data back, not prose](https://learn-agentic-ai-langgraph.netlify.app/learn/a4-structured-output/) | Ask for a fixed shape, validate it, and ordinary code can take over from there. |

### B. Agents

Give a model tools, put it in a loop, add memory, and learn when not to.

| | Lesson | In short |
|---|---|---|
| B1 | [Tools let a model act](https://learn-agentic-ai-langgraph.netlify.app/learn/b1-tool-calling/) | The model writes a request. Your code decides whether to run it. That gap is where you keep control. |
| B2 | [Build an agent from scratch](https://learn-agentic-ai-langgraph.netlify.app/learn/b2-agent-loop/) | An agent is a model calling tools in a loop until it is done. You can write one in about 20 lines. |
| B3 | [Short-term and long-term memory](https://learn-agentic-ai-langgraph.netlify.app/learn/b3-memory/) | Two different problems share one word. One is the current thread, the other is what outlives it. |
| B4 | [Workflow or agent?](https://learn-agentic-ai-langgraph.netlify.app/learn/b4-workflow-or-agent/) | If you can draw the steps, code the steps. Save agents for work whose path you can't predict. |

### C. Workflow patterns

Chains, routers, parallel steps and critic loops: dependable building blocks in plain Python.

| | Lesson | In short |
|---|---|---|
| C1 | [Prompt chaining](https://learn-agentic-ai-langgraph.netlify.app/learn/c1-chaining/) | Split one hard request into small steps, with a plain-code check between them. |
| C2 | [Routing](https://learn-agentic-ai-langgraph.netlify.app/learn/c2-routing/) | Classify first, then send each request to a path built for it. |
| C3 | [Running steps in parallel](https://learn-agentic-ai-langgraph.netlify.app/learn/c3-parallel/) | When steps don't depend on each other, run them together and combine the results. |
| C4 | [Critics and orchestrators](https://learn-agentic-ai-langgraph.netlify.app/learn/c4-evaluator-orchestrator/) | Two stronger patterns: one model improves another's work, or splits up a job it couldn't plan in advance. |

### D. LangGraph

State, branches, saved progress, human approval and several agents in one graph.

| | Lesson | In short |
|---|---|---|
| D1 | [State, nodes and edges](https://learn-agentic-ai-langgraph.netlify.app/learn/d1-first-graph/) | The three ideas behind LangGraph: shared state, functions that update it, and arrows between them. |
| D2 | [Branches and loops](https://learn-agentic-ai-langgraph.netlify.app/learn/d2-branches-loops/) | A conditional edge is a function that names the next node. Point it backwards and you have a loop. |
| D3 | [An agent as a graph](https://learn-agentic-ai-langgraph.netlify.app/learn/d3-agent-graph/) | Two nodes and one conditional edge rebuild the agent loop, and now you can change it. |
| D4 | [Saved progress and threads](https://learn-agentic-ai-langgraph.netlify.app/learn/d4-persistence/) | A checkpointer saves the state after each step, so a run can be continued, inspected or resumed. |
| D5 | [Pause for a human](https://learn-agentic-ai-langgraph.netlify.app/learn/d5-human-approval/) | interrupt() stops a graph mid-run and waits, for minutes or weeks, until someone answers. |
| D6 | [Several agents, one graph](https://learn-agentic-ai-langgraph.netlify.app/learn/d6-multi-agent/) | Put a whole graph inside a node to keep each specialist's context small and separate. |

### E. Knowledge & MCP

Let a model use your own documents, and share tools through an open protocol.

| | Lesson | In short |
|---|---|---|
| E1 | [Embeddings, or meaning as numbers](https://learn-agentic-ai-langgraph.netlify.app/learn/e1-embeddings/) | Turn text into a list of numbers so that similar meanings end up close together. |
| E2 | [Answer from your own documents (RAG)](https://learn-agentic-ai-langgraph.netlify.app/learn/e2-rag/) | Find the relevant passages first, then ask the model to answer from those and cite them. |
| E3 | [RAG that checks itself](https://learn-agentic-ai-langgraph.netlify.app/learn/e3-agentic-rag/) | Judge what came back, and if it doesn't help, search again with better words. |
| E4 | [MCP, one plug for every tool](https://learn-agentic-ai-langgraph.netlify.app/learn/e4-mcp/) | An open protocol so a tool you write once works in any AI app that supports it. |

### F. Production

Testing, safety, cost and everything a demo doesn't need but a product does.

| | Lesson | In short |
|---|---|---|
| F1 | [Test it like you mean it](https://learn-agentic-ai-langgraph.netlify.app/learn/f1-evals/) | A small set of real cases tells you whether a change helped. Without one you're guessing. |
| F2 | [Guardrails and prompt injection](https://learn-agentic-ai-langgraph.netlify.app/learn/f2-guardrails/) | Any text your agent reads can try to give it orders. Put the limits in code, where text can't argue. |
| F3 | [See what it did, and what it cost](https://learn-agentic-ai-langgraph.netlify.app/learn/f3-tracing-cost/) | Record each step of a run and you can explain slow answers, odd answers and big bills. |
| F4 | [Ship it and keep it running](https://learn-agentic-ai-langgraph.netlify.app/learn/f4-shipping/) | Retries, limits, safe repeats and a gradual rollout turn a demo into something people can rely on. |

## Run the site

You need Node.js 20 or newer.

```bash
npm install
npm run dev     # http://localhost:4321, rebuilds when you save
npm run build   # writes the static site to dist/
```

The build turns Markdown into plain HTML. It stops with a clear message if a diagram, quiz or internal link is broken.

```text
content/lessons/   one Markdown file per lesson
content/           course.json (lines, site address) and glossary.json
examples/          the Python files shown in the lessons
src/assets/        styles and browser scripts, no framework
scripts/           the build and the dev server
```

## Deploy your own

In Netlify choose **Add new project > Import an existing project** and pick your fork. `netlify.toml` holds the settings. If you fork it, change `repo` and `url` in `content/course.json`.

## Contribute

Fixes to a single sentence are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is [MIT](LICENSE). Lesson text and diagrams are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): share and adapt them, with credit. Not affiliated with LangChain, Anthropic or any other company named in the lessons.
