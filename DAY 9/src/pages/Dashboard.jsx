import {
  ArrowUpRight,
  BookOpenText,
  Code2,
  Lightbulb,
  PenLine,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ChatComposer from "../components/ChatComposer.jsx";
import ChatMessage from "../components/ChatMessage.jsx";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useChat } from "../context/ChatContext.jsx";

const suggestions = [
  {
    icon: Lightbulb,
    title: "Think through an idea",
    prompt: "Help me brainstorm a thoughtful birthday gift for a friend.",
  },
  {
    icon: PenLine,
    title: "Write something",
    prompt: "Write a clear, engaging introduction for an article about learning something new.",
  },
  {
    icon: Code2,
    title: "Understand some code",
    prompt: "Explain a short JavaScript function step by step.",
  },
  {
    icon: BookOpenText,
    title: "Learn a new topic",
    prompt: "Teach me the basics of how the internet works.",
  },
];

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { activeChat, error, isLoading, isSending, sendMessage, clearError } = useChat();
  const messagesEndRef = useRef(null);
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="chat-main">
        <Navbar
          sidebarOpen={sidebarOpen}
          title={activeChat?.title}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <section className="chat-stage" aria-label="Chat conversation">
          {messages.length === 0 ? (
            <div className="welcome-panel">
              <div className="welcome-orb">
                <Sparkles className="size-6" aria-hidden="true" />
              </div>
              <p className="welcome-eyebrow">YOUR AI COMPANION</p>
              <h1>
                What would you like
                <br className="hidden sm:block" /> to explore today?
              </h1>
              <p className="welcome-description">
                Ask a question, share an idea, or start with one of these.
              </p>
              <div className="suggestion-grid">
                {suggestions.map(({ icon: Icon, title, prompt }) => (
                  <button
                    className="suggestion-card group"
                    type="button"
                    key={title}
                    onClick={() => sendMessage(prompt)}
                    disabled={isSending}
                  >
                    <span className="suggestion-icon">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-xs font-medium text-foreground">{title}</span>
                      <span className="mt-1 block truncate text-[10px] text-muted">
                        {prompt.replace(/[:.]$/, "")}
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="conversation-list">
              {messages.map((message) => (
                <ChatMessage message={message} key={message.id} />
              ))}
              {isLoading && (
                <div className="message-row assistant-row" role="status" aria-label="Gemini is responding">
                  <div className="message-avatar assistant-avatar">
                    <Sparkles className="size-4" aria-hidden="true" />
                  </div>
                  <div className="message-content">
                    <div className="mb-2 text-xs font-semibold text-foreground">Orbit</div>
                    <div className="flex h-7 items-center gap-1.5">
                      <span className="typing-dot" />
                      <span className="typing-dot animation-delay-150" />
                      <span className="typing-dot animation-delay-300" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </section>
        <div className="composer-dock">
          <ChatComposer
            onSend={sendMessage}
            isSending={isSending}
            error={error}
            onClearError={clearError}
          />
        </div>
      </main>
    </div>
  );
}
