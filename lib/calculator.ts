import { zodResponsesFunction } from "openai/helpers/zod";
import { z } from "zod";
import { parseToolArguments } from "./tool-arguments.ts";
import type { ToolResult } from "./chat.ts";

const argumentsSchema = z.strictObject({
  operation: z.enum(["add", "subtract", "multiply", "divide"]),
  a: z.number().describe("Left operand"),
  b: z.number().describe("Right operand"),
});

export const calculatorTool = zodResponsesFunction({
  name: "calculator",
  description: "Calculate a + b, a - b, a × b or a ÷ b. For a multi-step expression, use the previous result in the next call.",
  parameters: argumentsSchema,
});

export function calculate(rawArguments: string): ToolResult {
  const parsed = parseToolArguments(rawArguments, argumentsSchema,
    "Provide an operation (add, subtract, multiply or divide) and two finite numbers, a and b.");
  if ("error" in parsed) return parsed;

  const { operation, a, b } = parsed.data;
  let value: number;
  switch (operation) {
    case "add": value = a + b; break;
    case "subtract": value = a - b; break;
    case "multiply": value = a * b; break;
    case "divide":
      if (b === 0) return { error: "Division by zero is undefined." };
      value = a / b;
      break;
  }
  return Number.isFinite(value) ? { value } : { error: "The result exceeds the numeric range." };
}
