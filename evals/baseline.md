# Agent evaluation

gpt-5.4-mini · 18 December 2026 (Sydney) · 20 cases

- Tool selection and approval · 20/20 (100%)
- Arguments · 12/12 (100%)
- Task completion · 19/20 (95%)
- Active time · median 1.89 s · 95th percentile 4.83 s
- Chat model · 34 calls · 30356 input tokens · 927 output tokens

The one miss was `explain-tools`. The answer described the model requesting a function and using its result, but omitted who runs it. A complete answer would say “The model requests a function, the app runs it, and the model uses the returned result.”

Each row covers one turn, including resumed steps. Timing excludes approval waits. Token counts exclude RAG embeddings.

Tool order and approval decisions are checked automatically. A reviewer checks equivalent inputs and grades replies against the [answer key](agent-cases.json). A dash means the case expects no tool execution.

Case | Tools | Inputs | Completion | Seconds | Tokens in | Tokens out
--- | --- | --- | --- | ---: | ---: | ---:
greeting | Pass | — | Pass | 2.64 | 848 | 20
explain-tools | Pass | — | Fail | 1.58 | 849 | 37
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
