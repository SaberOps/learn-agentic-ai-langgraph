import math
import random

# Scores a model might give the next token after "The capital of France is"
scores = {" Paris": 9.1, " the": 6.0, " located": 5.6, " Lyon": 4.2}


def probabilities(scores, temperature):
    weights = {t: math.exp(s / temperature) for t, s in scores.items()}
    total = sum(weights.values())
    return {t: w / total for t, w in weights.items()}


for temperature in (0.2, 1.0, 3.0):
    p = probabilities(scores, temperature)
    pick = random.choices(list(p), weights=list(p.values()))[0]
    row = "  ".join(f"{t.strip()} {v:.0%}" for t, v in p.items())
    print(f"T={temperature}: {row}  -> picked{pick}")
