import OpenAI from "openai";
import { z } from "zod";
import { AgentError, runAgent, type PausedRun } from "../../../lib/agent.ts";
import { MAX_HISTORY, MAX_USER_CHARS, type ChatResponse, type RunMetrics, type ToolActivity } from "../../../lib/chat.ts";
import { toolDefinitions } from "../../../lib/tool-registry.ts";

// Short-lived, single-use continuations for this local, single-process app.
const waiting = new Map<string, { run: PausedRun; activity: ToolActivity[]; metrics: RunMetrics }>();

const messageSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_USER_CHARS) }),
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(16000) }),
]);
const chatSchema = z.strictObject({
  messages: z.array(messageSchema).min(1).max(MAX_HISTORY),
  disabled: z.array(z.enum(toolDefinitions.map(tool => tool.name))).max(toolDefinitions.length).default([]),
}).refine(data => data.messages.at(-1)?.role === "user");
const decisionSchema = z.strictObject({ id: z.uuid(), approve: z.boolean() });
const requestSchema = z.union([chatSchema, decisionSchema]);

export async function POST(request: Request) {
  const start = performance.now();
  let activity: ToolActivity[] = [];
  let metrics: RunMetrics = { durationMs: 0, modelCalls: 0, inputTokens: 0, outputTokens: 0, missingUsage: false };

  // A resumed turn reuses its totals, excluding the time spent waiting for approval.
  function reply(body: ChatResponse, status = 200) {
    metrics.durationMs += performance.now() - start;
    return Response.json({ ...body, metrics }, { status });
  }

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return reply({ error: "Send a nonempty user message of up to 4,000 characters.", activity }, 400);
  }
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return reply({ error: "Add OPENAI_API_KEY to .env.local and restart the local server.", activity }, 503);
  }

  // Each active request gets a deadline. Time spent reading a confirmation is separate.
  const deadline = AbortSignal.timeout(75_000);
  const signal = AbortSignal.any([request.signal, deadline]);
  try {
    const data = parsed.data;
    let result: string | PausedRun;
    if ("id" in data) {
      const entry = waiting.get(data.id);
      if (!entry) return reply({ error: "This confirmation expired or was already used. Please ask again.", activity }, 409);
      waiting.delete(data.id);
      activity = entry.activity;
      metrics = entry.metrics;
      if (!data.approve) return reply({ answer: "Document search declined. I stopped here.", declined: true, activity });
      result = await entry.run.resume(signal);
    } else {
      const client = new OpenAI({ maxRetries: 0, timeout: 45000 });
      result = await runAgent(client, process.env.OPENAI_MODEL || "gpt-5.4-mini",
        data.messages, activity, signal, data.disabled, metrics);
    }
    if (typeof result === "string") return reply({ answer: result, activity });

    const id = crypto.randomUUID();
    waiting.set(id, { run: result, activity, metrics });
    setTimeout(() => waiting.delete(id), 5 * 60_000).unref();
    return reply({ confirmation: { id, name: result.name, arguments: result.arguments }, activity });
  } catch (error) {
    if (request.signal.aborted) return reply({ error: "Request stopped.", activity }, 499);
    if (deadline.aborted) return reply({ error: "The agent reached its 75-second time limit.", activity }, 504);
    let message = "The model service is unavailable. Please try again.";
    let status = 502;
    if (error instanceof AgentError) message = error.message;
    if (error instanceof OpenAI.APIConnectionTimeoutError) {
      status = 504;
      message = "The model took too long to respond. Please try again.";
    } else if (error instanceof OpenAI.APIError) {
      if (error.status === 429) {
        status = 429;
        message = error.code === "insufficient_quota"
          ? "OpenAI reported insufficient quota. Check the project billing settings."
          : "OpenAI is limiting requests. Wait a moment before trying again.";
      } else if ([401, 403, 404].includes(error.status ?? 0)) {
        message = "Check the server's OpenAI key, model name and project permissions.";
      }
    }
    return reply({ error: message, activity }, status);
  }
}
