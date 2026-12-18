import { calculate, calculatorTool } from "./calculator.ts";
import { convertCurrency, currencyTool } from "./currency.ts";
import { documentSearchTool, searchDocuments } from "./document-search.ts";
import { getWeather, weatherTool } from "./weather.ts";
import type { ToolResult } from "./chat.ts";

// Each entry connects the description sent to OpenAI to the function run on this server.
const registry = [
  { definition: calculatorTool, requiresApproval: false, execute: calculate, summary: "Four arithmetic operations" },
  { definition: weatherTool, requiresApproval: false, execute: getWeather, summary: "Current conditions by city" },
  { definition: currencyTool, requiresApproval: false, execute: convertCurrency, summary: "Latest reference exchange rates" },
  { definition: documentSearchTool, requiresApproval: true, execute: searchDocuments, summary: "Passages from your RAG library" },
];

export const toolDefinitions = registry.map(tool => tool.definition);
export const availableTools = registry.map(tool => ({ name: tool.definition.name, summary: tool.summary, requiresApproval: tool.requiresApproval }));

// The browser can narrow access. Only the registry decides which calls require consent.
export function prepareTool(name: string, rawArguments: string, disabled: string[]) {
  const tool = registry.find(entry => entry.definition.name === name);
  if (!tool || disabled.includes(name)) return null;
  return {
    requiresApproval: tool.requiresApproval,
    execute: (signal?: AbortSignal): Promise<ToolResult> =>
      Promise.resolve(tool.execute(rawArguments, signal)),
  };
}

export async function executeTool(name: string, rawArguments: string, signal?: AbortSignal): Promise<ToolResult> {
  const tool = prepareTool(name, rawArguments, []);
  if (!tool) return { error: "Unknown tool." };
  if (tool.requiresApproval) return { error: "Confirmation required." };
  return tool.execute(signal);
}
