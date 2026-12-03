import express from "express";
import mongoose from "mongoose";
import Chat from "../models/Chat.js";

const router = express.Router();
const MAX_MESSAGES_PER_CHAT = 200;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_TITLE_LENGTH = 120;

function isValidMessages(messages) {
  return (
    Array.isArray(messages) &&
    messages.length <= MAX_MESSAGES_PER_CHAT &&
    messages.every(
      (message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        Boolean(message.content.trim()) &&
        message.content.length <= MAX_MESSAGE_LENGTH,
    )
  );
}

function serializeMessages(messages) {
  return messages.map(({ role, content }) => ({ role, content: content.trim() }));
}

function isValidChatId(id) {
  return mongoose.isValidObjectId(id);
}

router.get("/", async (_req, res, next) => {
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 }).lean();
    return res.json({ chats });
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { messages = [] } = req.body ?? {};
    if (!isValidMessages(messages)) {
      return res.status(400).json({ message: "Messages are invalid or exceed the chat limit." });
    }

    const firstUserMessage = messages.find((message) => message.role === "user")?.content;
    const title =
      typeof req.body?.title === "string"
        ? req.body.title.trim()
        : firstUserMessage?.trim().slice(0, 120);

    if (!title || title.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({
        message: `Provide a title of ${MAX_TITLE_LENGTH} characters or fewer.`,
      });
    }

    const chat = await Chat.create({
      title,
      messages: serializeMessages(messages),
    });
    return res.status(201).json({ chat });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  if (!isValidChatId(req.params.id)) {
    return res.status(400).json({ message: "Invalid chat ID." });
  }

  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found." });
    }
    return res.json({ chat });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  if (!isValidChatId(req.params.id)) {
    return res.status(400).json({ message: "Invalid chat ID." });
  }

  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found." });
    }

    const body = req.body ?? {};
    const hasTitle = Object.hasOwn(body, "title");
    const hasMessages = Object.hasOwn(body, "messages");
    if (!hasTitle && !hasMessages) {
      return res.status(400).json({ message: "Provide a title or messages to update." });
    }

    if (hasTitle) {
      if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > MAX_TITLE_LENGTH) {
        return res.status(400).json({
          message: `Provide a non-empty title of ${MAX_TITLE_LENGTH} characters or fewer.`,
        });
      }
      chat.title = body.title.trim();
    }

    if (hasMessages) {
      if (!isValidMessages(body.messages)) {
        return res.status(400).json({ message: "Messages are invalid or exceed the chat limit." });
      }
      chat.messages = serializeMessages(body.messages);
    }

    await chat.save();
    return res.json({ chat });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  if (!isValidChatId(req.params.id)) {
    return res.status(400).json({ message: "Invalid chat ID." });
  }

  try {
    const chat = await Chat.findByIdAndDelete(req.params.id);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found." });
    }
    return res.json({ message: "Chat deleted.", id: chat.id });
  } catch (error) {
    return next(error);
  }
});

export default router;
