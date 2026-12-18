import { recordings } from "./recordings.js";

const get = id => document.getElementById(id);
const questions = get("questions");
const conversation = get("conversation");
const labels = [
  "Say hello", "Explain function calling", "Weather vs climate", "Multiply two numbers",
  "Count remaining tickets", "Split photos into folders", "Divide by zero", "Chain two calculations",
  "Continue a calculation", "Check Sydney weather", "Ask without a location", "Request a forecast",
  "Convert AUD to USD", "Convert USD to AUD", "Ask without a currency", "Disable the weather tool",
  "Find the opening lens", "Look up and calculate", "Check for missing evidence", "Decline a search",
];
const topics = ["Conversation", "Calculator", "Weather", "Currency", "Documents"];
const samples = recordings.map((item, index) => {
  const group = index < 3 ? 0 : index < 9 ? 1 : index < 12 || index === 15 ? 2 : index < 15 ? 3 : 4;
  return { ...item, topic: topics[group], label: labels[index] };
});
const byId = id => samples.find(item => item.id === id);
let visible = samples;
let selected = byId("two-calculations");
let timer;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action, className) {
  const node = element("button", text, className);
  node.onclick = action;
  return node;
}

function showList() {
  questions.replaceChildren();
  get("count").textContent = visible.length;
  for (const item of visible) {
    const row = button("", () => select(item, true));
    row.append(element("strong", item.label), element("small", item.prompt));
    row.dataset.id = item.id;
    questions.append(row);
  }
}

function showMetrics(metrics) {
  const stats = get("metrics");
  stats.replaceChildren();
  if (!metrics) return;
  for (const [name, value] of [
    ["Active time", (metrics.durationMs / 1000).toFixed(2) + " s"],
    ["Model calls", metrics.modelCalls],
    ["Input tokens", metrics.inputTokens.toLocaleString()],
    ["Output tokens", metrics.outputTokens.toLocaleString()],
  ]) {
    const cell = element("div", "");
    cell.append(element("small", name), element("strong", value));
    stats.append(cell);
  }
}

const symbols = { add: "+", subtract: "−", multiply: "×", divide: "÷" };
function calculator(args) {
  const box = element("div", "", "calculator");
  const number = (value, label) => {
    const field = document.createElement("input");
    field.type = "number";
    field.step = "any";
    field.value = value;
    field.setAttribute("aria-label", label);
    return field;
  };
  const left = number(args.a, "First number");
  const right = number(args.b, "Second number");
  const operator = document.createElement("select");
  operator.setAttribute("aria-label", "Operation");
  for (const [name, symbol] of Object.entries(symbols)) {
    operator.add(new Option(symbol, name));
  }
  operator.value = args.operation;
  const output = element("output", "");
  function update() {
    const a = left.valueAsNumber;
    const b = right.valueAsNumber;
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      output.value = "Enter two numbers";
      return;
    }
    if (operator.value === "divide" && b === 0) {
      output.value = "Undefined";
      return;
    }
    const values = { add: a + b, subtract: a - b, multiply: a * b, divide: a / b };
    const value = values[operator.value];
    output.value = Number.isFinite(value) ? String(value) : "Out of range";
  }
  box.append(left, operator, right, "=", output);
  box.oninput = update;
  update();
  return box;
}

function toolStep(call, index) {
  const details = element("details", "", "step");
  const summary = element("summary", "");
  const args = call.arguments;
  const result = call.result;
  let preview;
  if (call.name === "calculator") {
    preview = [args.a, symbols[args.operation], args.b, "=", result.error ?? result].join(" ");
  } else if (call.name === "search_documents") {
    preview = result.length + " passages";
  } else if (call.name === "weather") {
    preview = result.temperatureC + " °C";
  } else {
    preview = result.convertedAmount + " " + result.to;
  }
  summary.append(element("span", index + 1, "number"), element("code", call.name), element("span", preview, "preview"));
  details.append(summary, element("small", "Arguments"), element("pre", JSON.stringify(args, null, 2)),
    element("small", "Result"), element("pre", JSON.stringify(result, null, 2)));
  if (call.name === "calculator") {
    details.append(element("small", "Try your own numbers locally"), calculator(args));
  }
  return details;
}

function finish(item) {
  conversation.append(element("h3", "Agent"), element("p", item.answer, "answer"));
  showMetrics(item.metrics);
}

function play(item, animate) {
  let index = 0;
  if (item.calls.length) conversation.append(element("h3", "Agent activity"));
  function advance() {
    if (index === item.calls.length) return finish(item);
    conversation.append(toolStep(item.calls[index], index));
    index++;
    if (animate) timer = setTimeout(advance, 550);
    else advance();
  }
  advance();
}

function askPermission(item) {
  const box = element("div", "", "approval");
  const search = item.id === "decline-search" ? byId("document-lookup") : item;
  box.append(element("strong", "Allow a sample document search?"),
    element("p", "Choose a branch of this replay. Only recorded sample data is used."));
  function decide(allow) {
    box.replaceWith(element("p", allow ? "✓ Search approved" : "Search declined", "decision"));
    if (allow) play(search, true);
    else {
      const declined = byId("decline-search");
      conversation.append(element("h3", "Agent"), element("p", declined.answer, "answer"));
      // The declined recording belongs to the original lens question only.
      if (item.prompt === declined.prompt) showMetrics(declined.metrics);
    }
  }
  box.append(button("Allow once", () => decide(true), "primary"), button("Decline", () => decide(false)));
  conversation.append(box);
}

function select(item, focus = false, animate = true) {
  clearTimeout(timer);
  selected = item;
  for (const row of questions.children) row.setAttribute("aria-pressed", String(row.dataset.id === item.id));
  const index = visible.indexOf(item);
  get("previous").disabled = index === 0;
  get("next").disabled = index === visible.length - 1;
  get("position").textContent = (index + 1) + " of " + visible.length;
  conversation.replaceChildren();
  showMetrics(null);
  if (item.history) conversation.append(element("p", "Previous turn · " + item.history.map(m => m.content).join(" → "), "context"));
  if (item.id === "disabled-weather") conversation.append(element("p", "Weather permission off", "context"));
  conversation.append(element("p", item.prompt, "question"));
  if (item.topic === "Documents") askPermission(item);
  else play(item, animate);
  if (focus && matchMedia("(max-width: 760px)").matches) {
    get("stage").focus({ preventScroll: true });
    get("stage").scrollIntoView({ block: "start" });
  }
  const active = questions.querySelector('[aria-pressed="true"]');
  if (active.offsetTop < questions.scrollTop || active.offsetTop + active.offsetHeight > questions.scrollTop + questions.clientHeight) {
    questions.scrollTop = active.offsetTop - questions.clientHeight / 3;
  }
}

get("filter").onchange = event => {
  const topic = event.target.value;
  visible = samples.filter(item => topic === "all" || item.topic === topic);
  showList();
  select(visible[0]);
};
get("previous").onclick = () => select(visible[visible.indexOf(selected) - 1]);
get("next").onclick = () => select(visible[visible.indexOf(selected) + 1]);
get("replay").onclick = () => select(selected);
get("scores").onclick = () => get("report").showModal();
get("close").onclick = () => get("report").close();
showList();
select(selected, false, false);
