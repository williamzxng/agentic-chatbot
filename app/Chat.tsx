"use client";

import { useEffect, useRef, useState } from "react";
import ActivityPanel from "./ActivityPanel";
import { MAX_HISTORY, MAX_USER_CHARS, type ChatResponse, type Message, type ToolSummary } from "../lib/chat";

type Turn = { question: string; response?: ChatResponse };

function traceLabel(response: ChatResponse) {
  if ("error" in response && response.cancelled) return "Stopped";
  const steps = response.activity.map(step => step.name);
  if ("confirmation" in response) steps.push("Awaiting approval");
  if ("answer" in response && response.declined) steps.push("Declined");
  if (steps.length) return steps.join(" → ");
  return "answer" in response ? "Direct reply" : "No tool calls";
}

const examples = [
  { title: "Look up and calculate", prompt: "According to the Orbit House handoff, which lens is used for the opening dolly shot, and what focal length would a 2× teleconverter give?", icon: "⌕" },
  { title: "Convert currency", prompt: "How much is 100 AUD in USD?", icon: "⇄" },
  { title: "Run a calculation", prompt: "What is 147 × 28?", icon: "×" },
  { title: "Check the weather", prompt: "What’s the weather in Sydney, Australia right now?", icon: "☀" },
  { title: "Just chat", prompt: "What is function calling?", icon: "?" },
];

export default function Chat({ availableTools }: { availableTools: ToolSummary[] }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [disabled, setDisabled] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [selected, setSelected] = useState(0);
  const active = useRef<AbortController | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const current = turns[selected];
  const latest = turns.at(-1)?.response;
  const confirmation = latest && "confirmation" in latest ? latest.confirmation : undefined;
  const pending = turns.length > 0 && !turns.at(-1)?.response;

  useEffect(() => {
    const area = transcript.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [turns]);

  async function send(question: string) {
    const text = question.trim();
    if (!text || active.current || confirmation) return;
    const messages: Message[] = [];
    for (const turn of turns) {
      if (turn.response && "answer" in turn.response) {
        messages.push({ role: "user", content: turn.question }, { role: "assistant", content: turn.response.answer });
      }
    }
    messages.push({ role: "user", content: text });
    const index = turns.length;
    setSelected(index);
    setTurns([...turns, { question: text }]);
    setDraft("");
    await submit(index, { messages: messages.slice(-MAX_HISTORY), disabled });
  }

  async function decide(approve: boolean) {
    if (!confirmation || active.current) return;
    const index = turns.length - 1;
    setSelected(index);
    setTurns(turns.map((turn, i) => i === index ? { question: turn.question } : turn));
    await submit(index, { id: confirmation.id, approve });
  }

  async function submit(index: number, body: object) {
    const controller = new AbortController();
    active.current = controller;
    let response: ChatResponse;
    try {
      const result = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      response = await result.json();
      controller.signal.throwIfAborted();
    } catch {
      response = controller.signal.aborted
        ? { error: "Request stopped.", cancelled: true, activity: latest && "confirmation" in latest ? latest.activity : [] }
        : { error: "Could not reach the chat server. Check the connection and try again.", activity: [] };
    }
    setTurns(previous => previous.map((turn, i) => i === index ? { ...turn, response } : turn));
    active.current = null;
    field.current?.focus();
  }

  return (
    <main className="shell">
      <header className="masthead flex items-center justify-between">
        <h1 className="flex items-center gap-3"><img src="/icon.svg" alt="" width="35" height="35" />Agentic Chatbot</h1>
        <button className="new-chat" disabled={pending || !!confirmation || !turns.length} onClick={() => {
          setTurns([]); setSelected(0); setDraft(""); field.current?.focus();
        }}><span aria-hidden="true">＋</span> New chat</button>
      </header>
      <div className="workspace">
        <section className="conversation" aria-label="Conversation">
          <div className="section-head flex items-center gap-2.5"><span className="chat-indicator" aria-hidden="true" /><h2>Conversation</h2></div>
          <div className="transcript" ref={transcript}>
            {turns.length === 0 ? (
              <div className="intro">
                <div className="prompt-symbol" aria-hidden="true">›<span>_</span></div>
                <h3>Where should we start?</h3>
                <p>Try a prompt and follow the agent’s choice in the activity panel.</p>
                <div className="examples">
                  {examples.map(example => (
                    <button key={example.title} onClick={() => void send(example.prompt)}>
                      <span className="example-icon" aria-hidden="true">{example.icon}</span>
                      <span><strong>{example.title}</strong><small>{example.prompt}</small></span>
                      <span className="example-arrow" aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="turns" role="log" aria-label="Chat messages" aria-live="polite">
                {turns.map((turn, index) => (
                  <article key={index}>
                    <div className="question">{turn.question}</div>
                    <div className="answer">
                      <span className="speaker">Agent</span>
                      {!turn.response ? <p role="status">Thinking…</p> : "confirmation" in turn.response ? (
                        <div className="approval">
                          <strong>Allow this document search?</strong>
                          <p>Matching passages from your library will be sent to OpenAI for this answer.</p>
                          <code>{turn.response.confirmation.name} {turn.response.confirmation.arguments}</code>
                          <div className="flex gap-2">
                            <button className="new-chat allow" onClick={() => void decide(true)}>Allow once</button>
                            <button className="new-chat" onClick={() => void decide(false)}>Decline</button>
                          </div>
                        </div>
                      ) : "answer" in turn.response ?
                        <p>{turn.response.answer}</p> : <p className="error" role="alert">{turn.response.error}</p>}
                      {turn.response && (
                        <div className="flex flex-wrap items-center gap-3">
                          <button className="trace-link" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                            {traceLabel(turn.response)} · {selected === index ? "Viewing activity" : "View activity"}
                          </button>
                          {turn.response.activity.some(step => step.name === "weather" && "value" in step.result) && (
                            <a className="trace-link" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo</a>
                          )}
                          {"error" in turn.response && <button className="trace-link" disabled={pending || !!confirmation} onClick={() => void send(turn.question)}>Retry</button>}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
          <form className="composer" onSubmit={event => { event.preventDefault(); void send(draft); }}>
            <div className="compose-box">
              <textarea readOnly={!!confirmation} ref={field} aria-label="Message" placeholder="Message the agent…" rows={2} maxLength={MAX_USER_CHARS}
                value={draft} onChange={event => setDraft(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault(); void send(draft);
                  }
                }} />
              {pending ? (
                <button type="button" className="new-chat" onClick={() => active.current?.abort()}>Stop</button>
              ) : (
                <button aria-label="Send message" className="send" disabled={!draft.trim() || !!confirmation}>↑</button>
              )}
            </div>
            <small>Enter to send <span>·</span> Shift + Enter for a new line</small>
          </form>
        </section>
        <ActivityPanel metrics={current?.response?.metrics} availableTools={availableTools} disabled={disabled} locked={pending || !!confirmation}
          onToggle={name => setDisabled(list => list.includes(name) ? list.filter(item => item !== name) : [...list, name])}
          cancelled={!!current?.response && "error" in current.response && !!current.response.cancelled}
          declined={!!current?.response && "answer" in current.response && !!current.response.declined}
          awaiting={!!current?.response && "confirmation" in current.response} activity={current?.response?.activity ?? []} pending={Boolean(current && !current.response)}
          finished={Boolean(current?.response)} failed={Boolean(current?.response && "error" in current.response)} />
      </div>
    </main>
  );
}
