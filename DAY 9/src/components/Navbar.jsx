import { Menu, PanelLeftClose, Sparkles } from "lucide-react";
import { Button } from "./ui/button.jsx";

export default function Navbar({ onToggleSidebar, sidebarOpen, title }) {
  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-4 sm:px-7">
      <div className="flex items-center gap-3">
        <Button
          className="size-9"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="size-[18px]" aria-hidden="true" />
          ) : (
            <Menu className="size-[18px]" aria-hidden="true" />
          )}
        </Button>
        <span className="max-w-[42vw] truncate text-sm font-medium text-foreground">
          {title || "New conversation"}
        </span>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-[11px] text-muted-foreground">
        <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
        <span>Gemini 3.5 Flash Lite</span>
        <span className="hidden rounded-full bg-hover px-1.5 py-0.5 text-[9px] text-muted sm:inline">
          AI
        </span>
      </div>
    </header>
  );
}
