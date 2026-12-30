"""One place that decides which model the examples talk to.

No setup:    python b2_agent_loop.py            -> scripted demo replies, no model needed
Free, local: MODEL=ollama:qwen3:4b python ...   -> a real model through Ollama
Anything else LangChain supports works too, e.g. MODEL=anthropic:<model-name>.
"""
import json
import os
from typing import Any

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage
from langchain_core.outputs import ChatGeneration, ChatResult
from langchain_core.runnables import RunnableLambda


class DemoModel(BaseChatModel):
    """Plays back scripted replies so an example's control flow can run anywhere."""

    replies: Any  # a list played in order, or a function (messages) -> reply
    turn: list = [0]

    @property
    def _llm_type(self) -> str:
        return "demo"

    def _generate(self, messages, stop=None, run_manager=None, **kwargs):
        if callable(self.replies):
            reply = self.replies(messages)
        else:
            reply = self.replies[self.turn[0] % len(self.replies)]
            self.turn[0] += 1
        message = AIMessage(reply) if isinstance(reply, str) else reply
        return ChatResult(generations=[ChatGeneration(message=message)])

    def bind_tools(self, tools, **kwargs):
        return self

    def with_structured_output(self, schema, **kwargs):
        return self | RunnableLambda(lambda m: schema(**json.loads(m.content)))


def get_model(demo):
    name = os.environ.get("MODEL")
    if not name:
        return DemoModel(replies=demo, turn=[0])
    from langchain.chat_models import init_chat_model

    return init_chat_model(name)


def call(name, **args):
    """A scripted 'please run this tool' reply."""
    return AIMessage("", tool_calls=[{"name": name, "args": args, "id": f"call_{name}"}])
