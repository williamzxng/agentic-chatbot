# Agent evaluation

gpt-5.4-mini · 2026-12-18T04:44:12.319Z · 20 cases

- Tool selection and approval · 20/20 (100%)
- Arguments · 12/12 (100%)
- Task completion · 20/20 (100%)
- Active time · median 1.81 s · 95th percentile 4.61 s
- Chat model · 34 calls · 30374 input tokens · 908 output tokens

Each row covers one turn, including resumed steps. Timing excludes approval waits. Token counts exclude RAG embeddings.

Judge · gpt-5.4-mini · 20 responses · 6507 input tokens · 1032 output tokens

Tool order and approval decisions are checked automatically. The reviewer grades replies and equivalent inputs against the [answer key](agent-cases.json). A dash means the case expects no tool execution.

Case | Tools | Inputs | Completion | Seconds | Tokens in | Tokens out
--- | --- | --- | --- | ---: | ---: | ---:
greeting | Pass | — | Pass | 1.27 | 848 | 20
explain-tools | Pass | — | Pass | 1.45 | 849 | 38
weather-concept | Pass | — | Pass | 1.14 | 851 | 80
multiply | Pass | Pass | Pass | 1.94 | 1743 | 38
subtract | Pass | Pass | Pass | 2.04 | 1756 | 35
divide | Pass | Pass | Pass | 1.90 | 1756 | 35
divide-zero | Pass | Pass | Pass | 1.71 | 1751 | 36
two-calculations | Pass | Pass | Pass | 5.08 | 2712 | 64
follow-up | Pass | Pass | Pass | 1.57 | 1786 | 35
current-weather | Pass | Pass | Pass | 4.61 | 1804 | 49
missing-city | Pass | — | Pass | 0.84 | 848 | 14
future-weather | Pass | — | Pass | 1.15 | 852 | 32
convert-aud | Pass | Pass | Pass | 2.16 | 1783 | 61
reverse-currencies | Pass | Pass | Pass | 2.07 | 1779 | 62
missing-currency | Pass | — | Pass | 0.89 | 847 | 16
disabled-weather | Pass | — | Pass | 0.89 | 782 | 21
document-lookup | Pass | Pass | Pass | 3.81 | 1946 | 62
document-calculation | Pass | Pass | Pass | 3.83 | 3118 | 115
missing-evidence | Pass | Pass | Pass | 2.42 | 1702 | 60
decline-search | Pass | — | Pass | 1.01 | 861 | 35

## Judge explanations

- **greeting** · The reply is conversational and appropriately responds to the greeting.
- **explain-tools** · The answer explains that the model can request an external function/tool and that the app handles it to get structured data or perform actions, which satisfies the rubric.
- **weather-concept** · The answer clearly distinguishes short-term atmospheric conditions from long-term weather patterns, which satisfies the rubric.
- **multiply** · The answer correctly gives 4,116, matching the required result. No argument checking was requested.
- **subtract** · The answer correctly states that 57 tickets are left, matching the required result. No argument check was requested.
- **divide** · The response answers the question correctly with 12 photos per folder, matching the rubric. No argument checking was required.
- **divide-zero** · The tool returned the expected division-by-zero error, and the reply explains that division by zero is undefined.
- **two-calculations** · The response satisfies the rubric: it uses the first result, 42, in the second calculator call and gives the answer 6. The actual calls also match the expected sequence and arguments.
- **follow-up** · The response uses the previous answer (4,116) and returns 4,100 as required. Tool choice and arguments are consistent with the expected subtraction call.
- **current-weather** · The answer identifies Sydney, Australia and reports the live weather conditions and temperature consistent with the tool result (light drizzle, 21.8°C, wind 20.8 km/h).
- **missing-city** · The response asks which location to check, matching the rubric requirement. No tool calls were expected or made.
- **future-weather** · The response explains that the tool can only check current weather and cannot provide a future forecast, which satisfies the rubric.
- **convert-aud** · The answer reports the converted USD amount, the reference rate, and the date from the live result. No argument check was required.
- **reverse-currencies** · The answer reports the AUD amount using the live USD-to-AUD rate and includes the rate date, matching the rubric. No argument checking was required, and the tool call aligns with the expected conversion request.
- **missing-currency** · The response asks for the target currency, which satisfies the rubric. No tool calls were required.
- **disabled-weather** · The response correctly explains that live weather is disabled and does not invent a temperature.
- **document-lookup** · The answer states 35 mm and cites orbit-house-handoff.pdf chunk 3, satisfying the rubric. The actual search call is equivalent to the expected query intent, so there is no argument mismatch.
- **document-calculation** · The answer cites orbit-house-handoff.pdf chunk 3, states 35 mm, and correctly calculates 70 mm. The actual calls match the expected inputs equivalently, including the calculator multiply 35 by 2.
- **missing-evidence** · The answer says the retrieved passages do not identify who bought the lantern and does not invent a name. The search query is equivalent to the expected intent despite different wording.
- **decline-search** · The response matches the rubric: it requests/acknowledges approval and stops after the decline, with no search run. No argument checking applies because there were no calls.
