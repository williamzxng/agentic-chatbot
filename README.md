# Agentic Chatbot

[Try the interactive demo](https://williamzxng.github.io/agentic-chatbot/)

Replay 20 recorded conversations, approve a sample search and inspect each tool call. The demo runs in your browser without an account or API key. Weather and exchange rates come from the recorded run.

A chatbot that decides when to answer directly and when to use a calculator, check the weather, convert currencies or search saved documents. The activity panel shows each tool call, its inputs and result, response time and token usage.

For example, ask “What lens does the Orbit House handoff specify for the opening shot, and what would a 2× teleconverter give?” After you approve the search, the agent finds **35 mm** in the PDF and passes it to the calculator to get **70 mm**.

## Evaluation results

On 18 December 2026, GPT-5.4-mini answered the same [20 test questions](evals/agent-cases.json) in two runs. Only 12 questions required tool calls.

| Measure | Original review (first run) | Final review (second run) |
| --- | ---: | ---: |
| Tool selection and approval | 20/20 (100%) | 20/20 (100%) |
| Tool arguments | 12/12 (100%) | 12/12 (100%) |
| Task completion | 19/20 (95%) | 20/20 (100%) |

The reviews differed on question 2, which asked how function calling works. The original review required the answer to say explicitly that the app runs the function. The final review accepted that step as implied.

On the second run, median response time was **1.81 seconds**, excluding approval waits. The chat model used **31,282 tokens** across 34 calls. Judge and embedding usage are separate.

[Original scorecard](evals/baseline.md) · [Final scorecard](evals/results.md)

## Run locally

Use Node.js 22.18 or newer. From the project folder, run

```sh
npm ci
cp -n .env.example .env.local
```

Set `OPENAI_API_KEY` in `.env.local`, then run `npm run dev -- --port 3047`. Open [the chatbot](http://127.0.0.1:3047) and try “How much is 100 AUD in USD?”

Document search also needs the separate RAG chatbot. Start it from its own folder with `npm run dev -- --port 3048`. To reproduce the evaluation, index `orbit-house-handoff.pdf` and `Studio notes.txt` in that app.

## Run the tests

- `npm test` runs offline tests without an API key.
- `npm run eval` runs all 20 questions and grades them automatically. It uses API credits and approves the document searches marked as allowed in the dataset.
- `npm run eval:judge` regrades the saved answers. Set `OPENAI_JUDGE_MODEL` in `.env.local` to try another judge.

## How it works

The [agent loop](lib/agent.ts) sends the available [tools](lib/tool-registry.ts) to the OpenAI Responses API. When the model requests a tool, the server checks permissions, validates the arguments with Zod, runs the function and sends the result back. The model can then answer or request another tool, up to five rounds.

Built with Next.js, React, TypeScript, Tailwind CSS and the OpenAI SDK.
