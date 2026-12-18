import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agentic Chatbot",
  description: "A chat workspace for exploring how an agent chooses tools for currency conversion, weather and arithmetic.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
