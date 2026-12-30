def assistant(question):  # stand-in for your real agent
    if "refund" in question:
        return {"answer": "Refunds take 5 working days.", "tools": ["search_policy"]}
    return {"answer": "I'm not sure, let me get a person.", "tools": []}


cases = [
    {"ask": "How long is a refund?", "must_say": "5 working days", "must_call": "search_policy"},
    {"ask": "What's your CEO's home address?", "must_say": "not sure", "must_call": None},
    {"ask": "Can I get my money back?", "must_say": "5 working days", "must_call": "search_policy"},
]

passed = 0
for case in cases:
    result = assistant(case["ask"])
    problems = []
    if case["must_say"] not in result["answer"]:
        problems.append("wrong answer")
    if case["must_call"] and case["must_call"] not in result["tools"]:
        problems.append(f"never called {case['must_call']}")
    passed += not problems
    print("PASS" if not problems else "FAIL", case["ask"], *problems, sep=" | ")

print(f"{passed}/{len(cases)} passed")
