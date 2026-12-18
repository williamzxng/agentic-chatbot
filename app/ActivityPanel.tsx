import { MAX_TOOL_ROUNDS, type RunMetrics, type ToolActivity, type ToolSummary } from "../lib/chat";

function RunSummary({ metrics }: { metrics: RunMetrics }) {
  const { inputTokens, outputTokens, modelCalls, durationMs, missingUsage } = metrics;
  return (
    <div className="run-summary" aria-label="Selected turn usage">
      <dl>
        <div><dt>Active time</dt><dd>{(durationMs / 1000).toFixed(2)} s</dd></div>
        <div><dt>Model calls</dt><dd>{modelCalls}</dd></div>
        <div><dt>Tokens</dt><dd>{missingUsage ? "Partial" : (inputTokens + outputTokens).toLocaleString()}</dd></div>
      </dl>
      <p>Chat model · {inputTokens.toLocaleString()} in · {outputTokens.toLocaleString()} out</p>
    </div>
  );
}

function prettyArguments(raw: string) {
  try { return JSON.stringify(JSON.parse(raw), null, 2); }
  catch { return raw || "(empty)"; }
}

export default function ActivityPanel({ metrics, availableTools, disabled, locked, onToggle, cancelled, declined, awaiting, activity, pending, finished, failed }: {
  metrics?: RunMetrics;
  availableTools: ToolSummary[];
  disabled: string[];
  locked: boolean;
  cancelled: boolean;
  declined: boolean;
  awaiting: boolean;
  onToggle: (name: string) => void;
  activity: ToolActivity[];
  pending: boolean;
  finished: boolean;
  failed: boolean;
}) {
  return (
    <aside className="inspector" aria-label="Agent activity">
      <div className="flex items-center gap-2.5">
        <span className="trace-icon" aria-hidden="true">⌁</span>
        <h2>Agent activity</h2>
      </div>
      {metrics && <RunSummary metrics={metrics} />}
      <div className="tool-info">
        <h3 className="caption">Tool permissions</h3>
        <ul className="grid gap-3">
          {availableTools.map(tool => (
            <li key={tool.name} className="flex items-center gap-3">
              <input type="checkbox" className="accent-[var(--accent)] size-4 shrink-0" aria-label={`Enable ${tool.name}`}
                checked={!disabled.includes(tool.name)} disabled={locked} onChange={() => onToggle(tool.name)} />
              <div><strong className="tool-name">{tool.name}</strong><p>{tool.summary}{tool.requiresApproval && " · Ask each time"}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="caption">Execution trace</h3>
        <span className="rounds">{activity.length} / {MAX_TOOL_ROUNDS} rounds</span>
      </div>
      {cancelled && <p className="trace-empty text-sm" role="status">Stopped. Only steps already received are shown.</p>}
      {awaiting && <p className="trace-empty text-sm" role="status">Waiting for approval in the conversation.</p>}
      {declined && <p className="trace-empty text-sm" role="status">Document search declined. No search ran.</p>}
      {activity.length === 0 && !awaiting && !declined && !cancelled && (
        <div className="trace-empty" role="status">
          <strong>{pending ? "Running the agent…" : failed ? "Request failed" : finished ? "Direct reply" : "No tool calls yet"}</strong>
          <p>{pending ? "The trace will appear when this request finishes." : failed ? "No tools executed for this request." : finished ? "The model answered without a tool." : "When the agent uses a tool, its inputs, result and timing appear here."}</p>
        </div>
      )}
      {activity.length > 0 && (
        <ol className="trace-list" aria-label="Tool executions">
          {activity.map(step => (
            <li key={step.round}>
              <div className="flex items-center justify-between gap-2">
                <span className="caption">Round {step.round}</span>
                <span className="duration">{step.durationMs < 0.01 ? "<0.01" : step.durationMs.toFixed(2)} ms</span>
              </div>
              <div className="step-title">
                <strong className="tool-name">{step.name}</strong>
                {"error" in step.result ? <span className="error">Error</span> : <span>✓ Done</span>}
              </div>
              <details className="inputs" open={activity.length === 1}>
                <summary>Arguments</summary>
                <pre>{prettyArguments(step.arguments)}</pre>
              </details>
              <span className="field">{"error" in step.result ? "Tool error" : "Result"}</span>
              {"error" in step.result ? <code>{step.result.error}</code>
                : typeof step.result.value === "number" ? <code>{step.result.value}</code>
                : "matches" in step.result.value ? (
                  step.result.value.matches.length ? (
                    <details>
                      <summary className="cursor-pointer text-sm">View retrieved passages ({step.result.value.matches.length})</summary>
                      <ul className="grid gap-2 pt-2">
                        {step.result.value.matches.map(passage => (
                          <li key={passage.documentId + ":" + passage.chunkNumber}>
                            <strong className="text-xs break-words">{passage.fileName} · Chunk {passage.chunkNumber}</strong>
                            <p className="text-sm whitespace-pre-wrap break-words">{passage.text}</p>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : <code>No matching passages.</code>
                )
                : <pre>{JSON.stringify(step.result.value, null, 2)}</pre>}
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
