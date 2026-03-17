import React, { useState, useEffect } from "react";
import MessageItem from "./components/MessageItem";
import CommandFilter from "./components/CommandFilter";
import "./ChatLogsPage.css";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("all");

  const fetchChatHistory = async () => {
    try {
      const res = await fetch(
        "https://openclaw-chat-history-server.vercel.app/webhook/chat-history"
      );
      const data = await res.json();

      const transformed = [];

      // ✅ SORT ENTRIES FIRST (IMPORTANT)
      const sortedEntries = data.data.sort(
        (a, b) =>
          new Date(a.queriedAt || a.syncedAt) -
          new Date(b.queriedAt || b.syncedAt)
      );

      sortedEntries.forEach((entry) => {
        const baseTime = entry.queriedAt || entry.syncedAt;
        const hasCommandResponse =
          ((typeof entry.commandResponse === "string" &&
            entry.commandResponse.trim().length > 0) ||
            (entry.commandResponse !== null &&
              entry.commandResponse !== undefined &&
              typeof entry.commandResponse !== "string")) &&
          Boolean(entry.commandRan);
        const messageMeta = {
          entryId: entry.messageId,
          hasCommand: Boolean(entry.commandRan),
          hasCommandResponse,
        };

        // ✅ 1. USER INPUT (RIGHT SIDE)
        if (entry.query) {
          transformed.push({
            id: `${entry.messageId}-user`,
            sessionId: entry.sessionId,
            type: "chat",
            role: "user",
            content: entry.query,
            timestamp: baseTime,
            ...messageMeta,
          });
        }

        // ✅ 2. COMMAND (LEFT BOX)
        if (entry.commandRan) {
          transformed.push({
            id: `${entry.messageId}-command`,
            sessionId: entry.sessionId,
            type: "command",
            command: entry.commandRan,
            output: entry.commandResponse,
            timestamp: entry.responsedAt || baseTime,
            ...messageMeta,
          });
        }

        // ✅ 3. ASSISTANT OUTPUT (LEFT CHAT)
        if (
          entry.response &&
          !entry.response.includes("A new session was started")
        ) {
          transformed.push({
            id: `${entry.messageId}-assistant`,
            sessionId: entry.sessionId,
            type: "output",
            content: entry.response,
            timestamp: entry.responsedAt || baseTime,
            ...messageMeta,
          });
        }
      });

      setMessages(transformed);
    } catch (err) {
      console.error("Error fetching chat history", err);
    }
  };

  useEffect(() => {
    fetchChatHistory();
    const interval = setInterval(fetchChatHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  // ✅ FILTER
  const filteredMessages = messages.filter((m) => {
    if (filter === "all") return true;
    if (filter === "commands") return m.type === "command";
    if (filter === "chat") return m.type === "chat" || m.type === "output";
    if (filter === "with-response") return m.hasCommand && m.hasCommandResponse;
    if (filter === "without-response")
      return m.hasCommand && !m.hasCommandResponse;
    return true;
  });

  // ✅ GROUP BY SESSION
  const buildSessions = (msgs) => {
    const map = new Map();

    msgs.forEach((msg) => {
      if (!map.has(msg.sessionId)) {
        map.set(msg.sessionId, []);
      }
      map.get(msg.sessionId).push(msg);
    });

    return Array.from(map.entries()).map(([sessionId, msgs]) => ({
      sessionId,
      messages: msgs, // already ordered correctly
    }));
  };

  const sessions = buildSessions(filteredMessages);

  return (
    <div className="container">
      <div className="chat-page glass-morphism">
        <header className="chat-header">
          <h1>OPENCLAW CHAT HISTORY</h1>
          <CommandFilter filter={filter} onFilterChange={setFilter} />
        </header>

        <main className="message-list">
          {sessions.map((session) => (
            <div key={session.sessionId} className="session-group">
              <div className="conversation-thread">
                {session.messages.map((msg) => (
                  <MessageItem key={msg.id} message={msg} />
                ))}
              </div>
            </div>
          ))}

          {sessions.length === 0 && <div className="empty">No logs found.</div>}
        </main>
      </div>
    </div>
  );
};

export default App;
