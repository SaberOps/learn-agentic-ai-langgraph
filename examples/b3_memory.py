import json
from pathlib import Path

STORE = Path("memory.json")


def remember(user, key, value):
    data = json.loads(STORE.read_text()) if STORE.exists() else {}
    data.setdefault(user, {})[key] = value
    STORE.write_text(json.dumps(data, indent=2))


def system_prompt(user):
    data = json.loads(STORE.read_text()) if STORE.exists() else {}
    facts = "\n".join(f"- {k}: {v}" for k, v in data.get(user, {}).items())
    return f"You are a cooking assistant.\nKnown about this user:\n{facts or '- nothing yet'}"


# Conversation 1: a fact worth keeping comes up
remember("amel", "allergy", "peanuts")

# Conversation 2, next week: the message list is empty, but the fact is not lost
print(system_prompt("amel"))
STORE.unlink()
