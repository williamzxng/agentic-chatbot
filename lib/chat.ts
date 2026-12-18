// Shared by the browser and the route. Only messages go back into chat history.
export const MAX_HISTORY = 21;
export const MAX_USER_CHARS = 4000;
export const MAX_TOOL_ROUNDS = 5;

export type Message = { role: "user" | "assistant"; content: string };
export type ToolSummary = { name: string; summary: string; requiresApproval: boolean };
export type Confirmation = { id: string; name: string; arguments: string };
export type CurrentWeather = {
  location: string;
  localTime: string;
  timezone: string;
  conditions: string;
  temperatureC: number;
  precipitationMm: number;
  windKmh: number;
  source: "Open-Meteo";
};
export type CurrencyConversion = {
  amount: number;
  from: string;
  to: string;
  convertedAmount: number;
  rate: number;
  rateDate: string | null;
  source: "Frankfurter" | null;
};
export type DocumentPassage = {
  documentId: string;
  fileName: string;
  chunkNumber: number;
  text: string;
};
export type ToolResult = { value: number | CurrentWeather | CurrencyConversion | { matches: DocumentPassage[] } } | { error: string };

export type ToolActivity = {
  round: number;
  name: string;
  arguments: string;
  result: ToolResult;
  durationMs: number;
};

export type RunMetrics = {
  durationMs: number;
  modelCalls: number;
  inputTokens: number;
  outputTokens: number;
  missingUsage: boolean;
};

export type ChatResponse = {
  metrics?: RunMetrics;
  activity: ToolActivity[];
} & ({ answer: string; declined?: boolean } | { error: string; cancelled?: boolean } | { confirmation: Confirmation });
