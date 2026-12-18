import { isDeepStrictEqual } from "node:util";
import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import type { RunMetrics } from "../lib/chat.ts";
import { createJudge } from "./judge.ts";
import cases from "./agent-cases.json" with { type: "json" };

type Call = { name: string; arguments: unknown; result?: unknown };
type Result = {
  id: string;
  calls: Call[];
  answer: string;
  decision: string;
  error?: string;
  metrics: RunMetrics;
};

// Exact matches and commutative arithmetic are deterministic.
function sameArguments(expected: Call, actual: Call) {
  if (isDeepStrictEqual(expected.arguments, actual.arguments)) return true;
  if (expected.name !== "calculator") return false;
  const { operation, a, b } = expected.arguments as { operation: string; a: number; b: number };
  return ["add", "multiply"].includes(operation) &&
    isDeepStrictEqual(actual.arguments, { operation, a: b, b: a });
}

const baseline = process.argv.includes("--baseline");
const source = baseline ? "evals/baseline.json" : "evals/latest.json";
const { model, startedAt, results }: { model: string; startedAt: string; results: Result[] } =
  JSON.parse(await readFile(source, "utf8"));
if (results.length !== cases.length || cases.some((item, i) => item.id !== results[i].id)) {
  throw new Error("The saved run is incomplete or the dataset has changed. Run npm run eval.");
}

const review = process.argv.includes("--review");
const judgeModel = process.env.OPENAI_JUDGE_MODEL || "gpt-4.1";
const judge = process.argv.includes("--judge") && !review ? createJudge(judgeModel) : null;
const reader = review ? createInterface({ input: process.stdin, output: process.stdout }) : null;
const grades = reader?.[Symbol.asyncIterator]();
async function grade(question: string) {
  if (!grades) return "Review";
  while (true) {
    process.stdout.write(question + " [y/n] ");
    const line = await grades.next();
    if (line.done) throw new Error("Review stopped before all cases were graded.");
    const answer = line.value.trim().toLowerCase();
    if (answer === "y") return "Pass";
    if (answer === "n") return "Fail";
  }
}

const rows: (RunMetrics & { id: string; tools: string; args: string; completion: string; reason: string })[] = [];
for (const [index, item] of cases.entries()) {
  const result = results[index];
  const calls = result.calls;
  const expected = item.expectedCalls;
  const correctTools = isDeepStrictEqual(calls.map(c => c.name), expected.map(c => c.name))
    && result.decision === (item.approval ?? "none") && !result.error;
  if (review) {
    console.log("\n" + item.id, item.prompt, "\nExpected:", JSON.stringify(expected));
    console.log("Actual:", JSON.stringify(calls), result.decision, "\n", result.error ?? result.answer);
  }
  const differences = expected.filter((call, i) => correctTools && !sameArguments(call, calls[i]));
  const checkArguments = differences.length > 0 &&
    differences.every(call => call.name === "search_documents" || call.name === "weather");
  let args = expected.length === 0 ? "—" : correctTools && !differences.length ? "Pass" : "Fail";
  let completion = result.error ? "Fail" : "Review";
  let reason = result.error ?? "";
  if (review) {
    if (correctTools && differences.length) args = await grade("Are the arguments equivalent?");
    if (!result.error) completion = await grade(item.passIf);
  } else if (judge && !result.error) {
    try {
      const verdict = await judge.grade({
        prompt: item.prompt, history: item.history, disabled: item.disabled,
        passIf: item.passIf, expectedCalls: expected, checkArguments,
        actualCalls: calls, decision: result.decision, answer: result.answer,
      });
      completion = verdict.completed ? "Pass" : "Fail";
      reason = verdict.reason;
      if (checkArguments) {
        args = verdict.equivalentArguments === null ? "Review" : verdict.equivalentArguments ? "Pass" : "Fail";
      }
    } catch (error) {
      reason = "Judge unavailable (" + (error instanceof Error ? error.name : "error") + "). Review required.";
      if (checkArguments) args = "Review";
    }
    console.log(item.id, completion, reason);
  } else if (correctTools && differences.length) {
    args = "Review";
  }
  rows.push({ id: item.id, tools: correctTools ? "Pass" : "Fail", args, completion, reason, ...result.metrics });
}
reader?.close();

function score(key: "tools" | "args" | "completion") {
  const applicable = rows.filter(row => row[key] !== "—");
  const passed = applicable.filter(row => row[key] === "Pass").length;
  const pending = applicable.filter(row => row[key] === "Review").length;
  if (pending) return passed + " passed, " + pending + " awaiting review, " + (applicable.length - passed - pending) + " failed";
  return passed + "/" + applicable.length + " (" + Math.round(100 * passed / applicable.length) + "%)";
}

const times = rows.map(row => row.durationMs).sort((a, b) => a - b);
const middle = Math.floor(times.length / 2);
const median = (times[middle] + times[Math.floor((times.length - 1) / 2)]) / 2;
const p95 = times[Math.ceil(times.length * 0.95) - 1];
const seconds = (ms: number) => (ms / 1000).toFixed(2);
const sum = (key: "inputTokens" | "outputTokens" | "modelCalls") => rows.reduce((n, row) => n + row[key], 0);
const summary = [
  "# Agent evaluation",
  "",
  model + " · " + startedAt + " · " + rows.length + " cases",
  "",
  "- Tool selection and approval · " + score("tools"),
  "- Arguments · " + score("args"),
  "- Task completion · " + score("completion"),
  "- Active time · median " + seconds(median) + " s · 95th percentile " + seconds(p95) + " s",
  "- Chat model · " + sum("modelCalls") + " calls · " + sum("inputTokens") + " input tokens · " + sum("outputTokens") + " output tokens",
  "",
  "Each row covers one turn, including resumed steps. Timing excludes approval waits. Token counts exclude RAG embeddings.",
  rows.some(row => row.missingUsage) ? "Some calls lacked token data. Totals are partial." : "",
];
if (judge) {
  const { calls, inputTokens, outputTokens } = judge.usage;
  summary.push("Judge · " + judgeModel + " · " + calls + " responses · " + inputTokens + " input tokens · " + outputTokens + " output tokens", "");
  if (rows.some(row => row.completion === "Review" || row.args === "Review")) process.exitCode = 1;
}
console.log(summary.join("\n"));
if (review || judge) {
  const table = rows.map(row => [
    row.id, row.tools, row.args, row.completion, seconds(row.durationMs), row.inputTokens, row.outputTokens,
  ].join(" | "));
  const report = baseline ? "evals/baseline-judge.md" : "evals/results.md";
  const reasons = rows.map(row => "- **" + row.id + "** · " + row.reason.replace(/\s+/g, " "));
  await writeFile(report, [
    ...summary,
    "Tool order and approval decisions are checked automatically. The reviewer grades replies and equivalent inputs against the [answer key](agent-cases.json). A dash means the case expects no tool execution.",
    "",
    "Case | Tools | Inputs | Completion | Seconds | Tokens in | Tokens out",
    "--- | --- | --- | --- | ---: | ---: | ---:",
    ...table, "",
    ...(judge ? ["## Judge explanations", "", ...reasons, ""] : []),
  ].join("\n"));
} else {
  console.log("Run npm run eval:review to grade the saved answers without another API call.");
}
