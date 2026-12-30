import math

# Toy 3-number "embeddings": [animal-ness, vehicle-ness, size]
vectors = {
    "kitten": [0.9, 0.0, 0.1],
    "tiger": [0.9, 0.0, 0.8],
    "scooter": [0.0, 0.9, 0.2],
    "lorry": [0.0, 0.9, 0.9],
}


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


query = [0.8, 0.1, 0.1]  # "a small pet"
for word in sorted(vectors, key=lambda w: cosine(query, vectors[w]), reverse=True):
    print(f"{word:8} {cosine(query, vectors[word]):.2f}")
