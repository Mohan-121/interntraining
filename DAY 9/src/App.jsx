import Dashboard from "./pages/Dashboard.jsx";
import { ChatProvider } from "./context/ChatContext.jsx";
import "./App.css";

export default function App() {
  return (
    <ChatProvider>
      <Dashboard />
    </ChatProvider>
  );
}
