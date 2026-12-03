import { Clock3, MessageCircle, Moon, Plus, Sparkles, Sun, X } from "lucide-react";
import { useChat } from "../context/ChatContext.jsx";
import { Button } from "./ui/button.jsx";
import TaskList from "./TaskList.jsx";

export default function Sidebar({ isOpen, onClose }) {
  const {
    chats,
    activeChatId,
    deleteChat,
    isLoadingChats,
    selectChat,
    setTheme,
    startNewChat,
    theme,
  } = useChat();

  function beginNewChat() {
    startNewChat();
    onClose();
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${isOpen ? "is-visible" : ""}`}
        aria-label="Close navigation"
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? "is-open" : ""}`} aria-label="Chat sidebar">
        <div className="flex h-[68px] items-center justify-between px-4">
          <a className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground" href="/">
            <span className="grid size-8 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            Orbit
          </a>
          <Button
            className="size-9 md:hidden"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
          <Button
            className="hidden size-9 md:inline-flex"
            aria-label="Start a new chat"
            title="New chat"
            onClick={beginNewChat}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="px-3 pb-3">
          <Button
            variant="outline"
            className="h-10 w-full justify-start rounded-xl px-3 text-[13px]"
            onClick={beginNewChat}
          >
            <Plus className="size-4" aria-hidden="true" />
            New chat
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <div className="mb-2 flex items-center gap-2 px-3 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            <Clock3 className="size-3.5" aria-hidden="true" />
            Recent
          </div>
          <TaskList
            chats={chats}
            activeChatId={activeChatId}
            isLoading={isLoadingChats}
            onSelect={(id) => {
              selectChat(id);
              onClose();
            }}
            onDelete={deleteChat}
          />
        </div>

        <div className="border-t border-line p-3">
          <Button
            className="h-10 w-full justify-start rounded-xl px-3 text-[13px]"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
            {theme === "dark" ? "Light appearance" : "Dark appearance"}
          </Button>
          <div className="mt-3 flex items-center gap-2.5 rounded-xl px-2 py-2">
            <span className="grid size-8 place-items-center rounded-full bg-avatar text-xs font-semibold text-foreground">
              O
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">Orbit workspace</p>
              <p className="mt-0.5 text-[10px] text-muted">Powered by Gemini</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
