# Orbit AI Chat

A responsive React and Tailwind chatbot with a dark-first interface, conversation history, and a Node/Express API that talks to Google Gemini. The Gemini API key is read only by the backend.

## Project structure

```text
DAY 9/
├── backend/
│   ├── config/gemini.js
│   ├── middleware/aiLimiter.js
│   ├── models/Chat.js
│   ├── routes/chatRoutes.js
│   ├── routes/temp.js
│   └── Server.js
├── src/
│   ├── components/
│   ├── context/ChatContext.jsx
│   ├── pages/Dashboard.jsx
│   ├── App.css
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
└── package.json
```

## Run locally

1. From this folder, install dependencies with `npm install`.
2. Copy `.env.example` to `.env`. The default MongoDB URL targets the local `user_api` database on port 27017. Set `GEMINI_API_KEY` to your Google AI Studio key. Keep `.env` private; it is ignored by Git.
3. In one terminal run `npm run server`.
4. In another terminal run `npm run dev`, then open the Vite URL shown in the terminal.

The frontend proxies `/api` to the Express server on port 5000. Chat history is stored in MongoDB in the `user_api.chats` collection.

## Postman endpoints

Base URL: `http://localhost:5000`

| Method | URL | Purpose |
| --- | --- | --- |
| GET | `/api/chats` | List conversations |
| GET | `/api/chats/:id` | Read one conversation |
| POST | `/api/chats` | Create a conversation |
| PUT | `/api/chats/:id` | Replace its title and/or messages |
| DELETE | `/api/chats/:id` | Delete a conversation |
| POST | `/api/ai/chat` | Send a message to Gemini |

For `POST /api/chats`, select **Body → raw → JSON** and send:

```json
{
  "title": "Postman chat",
  "messages": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi there!" }
  ]
}
```

Copy the returned `chat._id` into `GET /api/chats/:id`, `PUT /api/chats/:id`, and `DELETE /api/chats/:id`. A `PUT` body can use the same JSON shape as `POST`. MongoDB Compass should show the `user_api` database and `chats` collection after the first successful create request; refresh the database list if needed.
