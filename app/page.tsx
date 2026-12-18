import Chat from "./Chat";
import { availableTools } from "../lib/tool-registry";

// Send only the display names and summaries to the browser.
export default function Page() {
  return <Chat availableTools={availableTools} />;
}
