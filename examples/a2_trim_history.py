def rough_tokens(text):
    return len(text) // 4 + 1  # rule of thumb for English; use a real tokenizer to bill


def fit(messages, budget):
    """Keep the system message, then as many recent messages as the budget allows."""
    system, *rest = messages
    left = budget - rough_tokens(system["content"])
    kept = []
    for message in reversed(rest):
        left -= rough_tokens(message["content"])
        if left < 0:
            break
        kept.append(message)
    return [system, *reversed(kept)]


history = [{"role": "system", "content": "You are a travel assistant."}]
for day in range(1, 41):
    history.append({"role": "user", "content": f"Plan day {day} of my trip, please."})

window = fit(history, budget=100)
print(f"{len(history)} messages in history, {len(window)} sent")
print("oldest one the model still sees:", window[1]["content"])
