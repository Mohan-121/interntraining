import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ChatContext = createContext(null);
const THEME_STORAGE_KEY = "orbit-theme";
const MAX_MESSAGE_LENGTH = 4000;
const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function normalizeChat(chat) {
  if (!chat || typeof chat !== "object" || !chat._id) {
    throw new Error("The server returned an invalid conversation.");
  }

  return {
    id: String(chat._id),
    title: chat.title,
    messages: (Array.isArray(chat.messages) ? chat.messages : []).map((message) => ({
      id: String(message._id ?? createId()),
      role: message.role,
      content: message.content,
    })),
    updatedAt: chat.updatedAt ?? new Date().toISOString(),
  };
}

function toApiMessages(messages) {
  return messages.map(({ role, content }) => ({ role, content }));
}

async function requestApi(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "The server could not complete the request.");
  }

  return data;
}

function requestErrorMessage(error) {
  return error instanceof TypeError
    ? "Could not reach the backend. Check that Express and MongoDB are running."
    : error.message;
}

export function ChatProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [activeChatId, setActiveChatId] = useState(null);
  const [loadingChatId, setLoadingChatId] = useState(null);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
    } catch (storageError) {
      console.error("Could not read the saved theme:", storageError);
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (storageError) {
      console.error("Could not save the selected theme:", storageError);
    }
  }, [theme]);

  useEffect(() => {
    let isCurrent = true;

    requestApi("/chats")
      .then((data) => {
        if (!Array.isArray(data?.chats)) {
          throw new Error("The server returned an invalid conversation list.");
        }
        if (isCurrent) {
          setChats(data.chats.map(normalizeChat));
        }
      })
      .catch((loadError) => {
        if (isCurrent) {
          setError(requestErrorMessage(loadError));
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingChats(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;

  function startNewChat() {
    setActiveChatId(null);
    setError("");
  }

  function selectChat(id) {
    setActiveChatId(id);
    setError("");
  }

  async function deleteChat(id) {
    try {
      await requestApi(`/chats/${encodeURIComponent(id)}`, { method: "DELETE" });
      setChats((current) => current.filter((chat) => chat.id !== id));
      setActiveChatId((current) => (current === id ? null : current));
      setError("");
    } catch (deleteError) {
      setError(requestErrorMessage(deleteError));
    }
  }

  async function sendMessage(rawMessage) {
    const message = rawMessage.trim();
    if (isLoadingChats) {
      setError("Loading your conversations. Please try again in a moment.");
      return;
    }
    if (!message) {
      setError("Type a message before sending.");
      return;
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      setError(`Keep your message under ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }
    if (loadingChatId) {
      return;
    }

    const existingChat = chats.find((chat) => chat.id === activeChatId) ?? null;
    const optimisticId = existingChat?.id ?? `pending-${createId()}`;
    const previousMessages = existingChat?.messages ?? [];
    const userMessage = { id: createId(), role: "user", content: message };
    const nextMessages = [...previousMessages, userMessage];
    const now = new Date().toISOString();
    const optimisticChat = {
      id: optimisticId,
      title: existingChat?.title ?? message.slice(0, 48),
      messages: nextMessages,
      updatedAt: now,
    };

    setActiveChatId(optimisticId);
    setError("");
    setLoadingChatId(optimisticId);
    setChats((current) => {
      const exists = current.some((chat) => chat.id === optimisticId);
      const updated = exists
        ? current.map((chat) => (chat.id === optimisticId ? optimisticChat : chat))
        : [optimisticChat, ...current];
      return updated.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });

    let persistedChatId = existingChat?.id ?? null;
    let userMessageSaved = false;

    try {
      const savedUserMessage = await requestApi(
        existingChat ? `/chats/${encodeURIComponent(existingChat.id)}` : "/chats",
        {
          method: existingChat ? "PUT" : "POST",
          body: JSON.stringify({
            title: optimisticChat.title,
            messages: toApiMessages(nextMessages),
          }),
        },
      );
      const savedChat = normalizeChat(savedUserMessage.chat);
      persistedChatId = savedChat.id;
      userMessageSaved = true;
      setLoadingChatId(persistedChatId);
      setActiveChatId((current) => (current === optimisticId ? persistedChatId : current));
      setChats((current) => {
        const remaining = current.filter(
          (chat) => chat.id !== optimisticId && chat.id !== persistedChatId,
        );
        return [savedChat, ...remaining].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt),
        );
      });

      const data = await requestApi("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message,
          history: previousMessages.slice(-20).map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            content: item.content,
          })),
        }),
      });
      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("The chat service returned an empty response. Please try again.");
      }

      const assistantMessage = {
        id: createId(),
        role: "assistant",
        content: data.reply.trim(),
      };
      const completedMessages = [...savedChat.messages, assistantMessage];
      setChats((current) =>
        current.map((chat) =>
          chat.id === persistedChatId
            ? {
                ...chat,
                messages: completedMessages,
                updatedAt: new Date().toISOString(),
              }
            : chat,
        ),
      );
      const savedConversation = await requestApi(
        `/chats/${encodeURIComponent(persistedChatId)}`,
        {
          method: "PUT",
          body: JSON.stringify({
            title: savedChat.title,
            messages: toApiMessages(completedMessages),
          }),
        },
      );
      const completedChat = normalizeChat(savedConversation.chat);
      setChats((current) =>
        current.map((chat) => (chat.id === persistedChatId ? completedChat : chat)),
      );
    } catch (requestError) {
      if (!userMessageSaved) {
        if (existingChat) {
          setChats((current) =>
            current.map((chat) => (chat.id === existingChat.id ? existingChat : chat)),
          );
        } else {
          setChats((current) => current.filter((chat) => chat.id !== optimisticId));
          setActiveChatId((current) => (current === optimisticId ? null : current));
        }
      }
      setError(requestErrorMessage(requestError));
    } finally {
      setLoadingChatId(null);
    }
  }

  const value = useMemo(
    () => ({
      chats,
      isLoadingChats,
      activeChat,
      activeChatId,
      error,
      isLoading: loadingChatId === activeChatId && loadingChatId !== null,
      isSending: loadingChatId !== null,
      theme,
      setTheme,
      startNewChat,
      selectChat,
      deleteChat,
      sendMessage,
      clearError: () => setError(""),
    }),
    [chats, isLoadingChats, activeChat, activeChatId, error, loadingChatId, theme],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used inside a ChatProvider.");
  }
  return context;
}
