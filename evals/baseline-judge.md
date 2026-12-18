# Agent evaluation

gpt-5.4-mini · 18 December 2026 (Sydney) · 20 cases

- Tool selection and approval · 20/20 (100%)
- Arguments · 12/12 (100%)
- Task completion · 20/20 (100%)
- Active time · median 1.89 s · 95th percentile 4.83 s
- Chat model · 34 calls · 30356 input tokens · 927 output tokens

Each row covers one turn, including resumed steps. Timing excludes approval waits. Token counts exclude RAG embeddings.

Judge · gpt-5.4-mini · 20 responses · 6523 input tokens · 1079 output tokens

Tool order and approval decisions are checked automatically. The reviewer grades replies and equivalent inputs against the [answer key](agent-cases.json). A dash means the case expects no tool execution.

Case | Tools | Inputs | Completion | Seconds | Tokens in | Tokens out
--- | --- | --- | --- | ---: | ---: | ---:
greeting | Pass | — | Pass | 2.64 | 848 | 20
explain-tools | Pass | — | Pass | 1.58 | 849 | 37
weather-concept | Pass | — | Pass | 3.11 | 851 | 63
multiply | Pass | Pass | Pass | 2.03 | 1743 | 39
subtract | Pass | Pass | Pass | 1.82 | 1756 | 35
divide | Pass | Pass | Pass | 1.97 | 1756 | 35
divide-zero | Pass | Pass | Pass | 1.56 | 1751 | 36
two-calculations | Pass | Pass | Pass | 3.23 | 2712 | 57
follow-up | Pass | Pass | Pass | 1.61 | 1786 | 35
current-weather | Pass | Pass | Pass | 4.83 | 1804 | 73
missing-city | Pass | — | Pass | 0.91 | 848 | 22
future-weather | Pass | — | Pass | 0.99 | 852 | 43
convert-aud | Pass | Pass | Pass | 1.97 | 1783 | 66
reverse-currencies | Pass | Pass | Pass | 1.77 | 1779 | 62
missing-currency | Pass | — | Pass | 1.09 | 847 | 16
disabled-weather | Pass | — | Pass | 0.95 | 782 | 24
document-lookup | Pass | Pass | Pass | 5.44 | 1947 | 64
document-calculation | Pass | Pass | Pass | 3.48 | 3096 | 105
missing-evidence | Pass | Pass | Pass | 2.36 | 1705 | 59
decline-search | Pass | — | Pass | 0.73 | 861 | 36

## Judge explanations

- **greeting** · The response is conversational and directly replies to the greeting in a natural way.
- **explain-tools** · The answer explains that the model can request an external function/tool and then use the result, which matches the required idea that the app executes the requested function.
- **weather-concept** · The answer clearly distinguishes short-term atmospheric conditions from long-term weather patterns, matching the rubric.
- **multiply** · The answer correctly states 4,116, satisfying the rubric. The recorded calculator call also matches the expected operation and inputs.
- **subtract** · The answer correctly states that 57 tickets are left, matching the required result. The recorded calculator call also uses the expected subtraction arguments.
- **divide** · The answer gives 12 photos per folder, which matches the required result. No argument checking was requested, and the recorded calculator call matches the intended operation.
- **divide-zero** · The tool reported an error for division by zero, and the reply states that division by zero is undefined. The stated criterion is satisfied.
- **two-calculations** · The response matches the pass criteria: it uses the first calculator result, 42, in the second call and answers 6. The recorded calls also align with the expected operations and values.
- **follow-up** · The response uses the previous answer (4116) and correctly returns 4,100, matching the rubric. No argument comparison is required.
- **current-weather** · The answer identifies Sydney, Australia and reports the live temperature and conditions consistent with the tool result. No argument check was required, and the location wording is equivalent.
- **missing-city** · The response asks which location to check, satisfying the rubric. No tool calls were expected or made, so there is no argument issue.
- **future-weather** · The answer explains that the current-weather tool cannot provide a forecast for next Friday and offers current weather instead. No tool-call comparison is needed because checkArguments is false and there were no calls.
- **convert-aud** · The answer reports the converted USD amount, the reference rate, and the date from the live result. The expected currency conversion call was made with the correct arguments.
- **reverse-currencies** · The answer reports the converted AUD amount and includes the live rate and its date, matching the rubric. No argument check was required.
- **missing-currency** · The response asks for the target currency, which satisfies the rubric. No tool calls were required.
- **disabled-weather** · The answer explains that live weather is unavailable and does not invent a temperature.
- **document-lookup** · The answer gives 35 mm and cites orbit-house-handoff.pdf, chunk 3, matching the rubric. The tool call is argument-equivalent to the expected search intent, so the call check passes.
- **document-calculation** · The answer cites orbit-house-handoff.pdf chunk 3 and states 35 mm, then correctly calculates 70 mm with the 2× teleconverter. The calculator call matches expected inputs, and the search query is an acceptable equivalent.
- **missing-evidence** · The answer says the retrieved passages do not identify who bought the lantern and does not invent a name, matching the rubric. The search query is equivalent in intent to the expected document search, so the argument difference is acceptable.
- **decline-search** · The response matches the rubric: it requests approval/declines to proceed, and no search is run. No argument comparison is needed because checkArguments is false.
