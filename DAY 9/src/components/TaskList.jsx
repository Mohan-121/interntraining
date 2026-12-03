import { Clock3, MessageSquare, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "./ui/button.jsx";

export default function TaskList({
  chats,
  activeChatId,
  isLoading,
  onSelect,
  onDelete,
}) {
  if (isLoading) {
    return <div className="px-3 py-5 text-xs text-muted">Loading conversations...</div>;
  }

  if (chats.length === 0) {
    return (
      <div className="px-3 py-5 text-xs leading-5 text-muted">
        Your conversations will show up here.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {chats.map((chat) => (
        <div
          className={`group flex items-center gap-1 rounded-xl ${
            chat.id === activeChatId ? "bg-hover text-foreground" : "text-muted-foreground hover:bg-hover"
          }`}
          key={chat.id}
        >
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors"
            onClick={() => onSelect(chat.id)}
            title={chat.title}
          >
            <MessageSquare className="size-4 shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate">{chat.title}</span>
          </button>
          <div className="relative shrink-0">
            <Button
              className="size-8 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              aria-label={`Conversation actions for ${chat.title}`}
              onClick={(event) => {
                event.currentTarget.nextElementSibling?.classList.toggle("hidden");
              }}
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
            <div className="absolute right-1 top-8 z-20 hidden min-w-36 rounded-xl border border-line bg-panel p-1 shadow-xl">
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-danger hover:bg-hover"
                onClick={() => onDelete(chat.id)}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Delete chat
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
