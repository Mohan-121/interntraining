import { ArrowUp, Paperclip, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "./ui/button.jsx";

const MAX_MESSAGE_LENGTH = 4000;

export default function ChatComposer({ onSend, isSending, error, onClearError }) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef(null);

  function submitMessage(event) {
    event.preventDefault();
    if (!message.trim() || isSending) return;
    onSend(message);
    setMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleChange(event) {
    setMessage(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 180)}px`;
    if (error) onClearError();
  }

  return (
    <div className="w-full max-w-[780px]">
      {error && (
        <div
          className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs leading-5 text-danger"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="shrink-0 underline underline-offset-2"
            onClick={onClearError}
          >
            Dismiss
          </button>
        </div>
      )}
      <form className="composer-shell" onSubmit={submitMessage}>
        <textarea
          ref={textareaRef}
          className="composer-input"
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message Orbit..."
          aria-label="Your message"
          maxLength={MAX_MESSAGE_LENGTH}
          rows={1}
          disabled={isSending}
        />
        <div className="flex items-center justify-between gap-3 px-1 pb-1">
          <div className="flex items-center gap-1 text-[10px] text-muted">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Gemini can make mistakes. Check important info.</span>
            <span className="sm:hidden">AI can make mistakes.</span>
            {message.length > MAX_MESSAGE_LENGTH - 150 && (
              <span className="ml-1">{message.length}/{MAX_MESSAGE_LENGTH}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              className="hidden size-8 sm:inline-flex"
              aria-label="Attachments are not available"
              title="Attachments are not available"
              disabled
            >
              <Paperclip className="size-4" aria-hidden="true" />
            </Button>
            <Button
              variant="primary"
              className="size-9 rounded-xl"
              type="submit"
              disabled={!message.trim() || isSending}
              aria-label={isSending ? "Waiting for Gemini" : "Send message"}
            >
              {isSending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : (
                <ArrowUp className="size-[18px]" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </form>
      <p className="mt-2 text-center text-[10px] text-muted sm:hidden">
        Enter to send · Shift + Enter for a new line
      </p>
    </div>
  );
}
