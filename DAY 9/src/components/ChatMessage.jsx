import { Bot, Check, Copy, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === "assistant";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Could not copy the response:", error);
    }
  }

  return (
    <article className={`message-row ${isAssistant ? "assistant-row" : "user-row"}`}>
      <div className={`message-avatar ${isAssistant ? "assistant-avatar" : "user-avatar"}`}>
        {isAssistant ? (
          <Sparkles className="size-4" aria-hidden="true" />
        ) : (
          <UserRound className="size-4" aria-hidden="true" />
        )}
      </div>
      <div className="message-content">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">
            {isAssistant ? "Orbit" : "You"}
          </span>
          {isAssistant && <Bot className="size-3.5 text-muted" aria-hidden="true" />}
        </div>
        <p className="whitespace-pre-wrap break-words text-[14px] leading-7 text-message">
          {message.content}
        </p>
        {isAssistant && (
          <button
            type="button"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] text-muted transition-colors hover:bg-hover hover:text-foreground"
            onClick={copyMessage}
            aria-label="Copy response"
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </article>
  );
}
