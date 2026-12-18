import { writeFile, rename } from "node:fs/promises";
import { POST } from "../app/api/chat/route.ts";
import type { ChatResponse } from "../lib/chat.ts";
import cases from "./agent-cases.json" with { type: "json" };


async function send(body: object): Promise<ChatResponse> {
  const request = new Request("http://localhost/api/chat", {
    method: "POST", body: JSON.stringify(body),
  });
  const response = await POST(request);
  return response.json();
}

async function evaluate(item: typeof cases[number]) {
  const messages = [...(item.history ?? []), { role: "user", content: item.prompt }];
  let reply = await send({ messages, disabled: item.disabled ?? [] });
  let decision = "none";
  if ("confirmation" in reply) {
    const { id, name } = reply.confirmation;
    // Only the dataset's explicit allow cases may read documents.
    const approve = name === "search_documents" && item.approval === "allow";
    decision = approve ? "allow" : "decline";
    reply = await send({ id, approve });
  }

  const calls = reply.activity.map(step => {
    let args;
    try { args = JSON.parse(step.arguments); }
    catch { args = null; }
    const result = "error" in step.result ? step.result : step.result.value;
    // Record citations without copying private passages into the report.
    const evidence = typeof result === "object" && "matches" in result
      ? result.matches.map(match => match.fileName + "#" + match.chunkNumber)
      : result;
    return { name: step.name, arguments: args, result: evidence };
  });
  const answer = "answer" in reply ? reply.answer : "";
  const error = "error" in reply ? reply.error : "confirmation" in reply ? "Unexpected extra approval" : undefined;
  return { id: item.id, decision, calls, answer, error, metrics: reply.metrics };
}

if (!process.env.OPENAI_API_KEY) throw new Error("Set OPENAI_API_KEY before running the live evaluation.");
const startedAt = new Date().toISOString();
const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
const results = [];
for (const item of cases) {
  const result = await evaluate(item);
  results.push(result);
  console.log(item.id, result.error || result.calls.map(call => call.name).join(" → ") || result.decision);
}
await writeFile("evals/latest.json.tmp", JSON.stringify({ model, startedAt, results }, null, 2) + "\n");
await rename("evals/latest.json.tmp", "evals/latest.json");

