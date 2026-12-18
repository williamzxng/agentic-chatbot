import { zodResponsesFunction } from "openai/helpers/zod";
import { z } from "zod";
import type { ToolResult } from "./chat.ts";
import { parseToolArguments } from "./tool-arguments.ts";

const argumentsSchema = z.strictObject({
  query: z.string().trim().min(1).max(4000).describe("A specific question about a fact in the user's saved documents."),
});

export const documentSearchTool = zodResponsesFunction({
  name: "search_documents",
  description: "Find supporting passages in the user's saved RAG library. Use for questions about their files, including when a document supplies a number needed for a calculation.",
  parameters: argumentsSchema,
});

const searchResponseSchema = z.object({
  matches: z.array(z.object({
    documentId: z.string().min(1),
    fileName: z.string().min(1),
    chunkNumber: z.number().int().positive(),
    text: z.string().min(1),
  })).max(12), // Four nearest matches, each with up to two neighbouring chunks.
});

export async function searchDocuments(rawArguments: string, requestSignal?: AbortSignal): Promise<ToolResult> {
  const parsed = parseToolArguments(rawArguments, argumentsSchema, "Provide a nonempty query of up to 4,000 characters.");
  if ("error" in parsed) return parsed;

  const timeout = AbortSignal.timeout(30000);
  const signal = requestSignal ? AbortSignal.any([requestSignal, timeout]) : timeout;
  try {
    const url = new URL("/api/chat", process.env.RAG_CHATBOT_URL || "http://127.0.0.1:3048");
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: parsed.data.query, retrievalOnly: true, topK: 4 }),
      signal,
      cache: "no-store",
    });
    if (!response.ok) return { error: "The RAG chatbot could not search the library. Check its embeddings and database connection." };
    const result = searchResponseSchema.safeParse(await response.json());
    if (!result.success) return { error: "The RAG chatbot returned an unexpected response. Check that it supports retrievalOnly." };
    return { value: result.data };
  } catch {
    requestSignal?.throwIfAborted();
    return { error: timeout.aborted
      ? "The document search timed out. Try again later."
      : "Document search is unavailable. Check that the RAG chatbot is running at RAG_CHATBOT_URL." };
  }
}
