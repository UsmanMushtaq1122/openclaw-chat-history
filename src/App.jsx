import React, { useState, useEffect, useRef, useCallback } from "react";
import MessageItem from "./components/MessageItem";
import CommandFilter from "./components/CommandFilter";
import "./ChatLogsPage.css";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const chatEndRef = useRef(null);
  const prevMessageCountRef = useRef(0);

  // ✅ Smooth scroll
  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);

  // ✅ Fetch chat history (NO unnecessary state updates)
  const fetchChatHistory = useCallback(async () => {
    try {
      const res = await fetch(
        "https://openclaw-chat-history-server.vercel.app/webhook/chat-history"
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const list = Array.isArray(data?.data) ? data.data : [];

      const transformed = list
        .slice()
        .sort(
          (a, b) =>
            new Date(a.queriedAt || a.syncedAt) -
            new Date(b.queriedAt || b.syncedAt)
        )
        .flatMap((entry) => {
          const baseTime = entry.queriedAt || entry.syncedAt;

          const hasCommand = Boolean(entry.commandRan);

          const hasCommandResponse =
            hasCommand &&
            ((typeof entry.commandResponse === "string" &&
              entry.commandResponse.trim() !== "") ||
              (entry.commandResponse !== null &&
                entry.commandResponse !== undefined &&
                typeof entry.commandResponse !== "string"));

          const meta = {
            entryId: entry.messageId,
            sessionId: entry.sessionId,
            hasCommand,
            hasCommandResponse,
          };

          const result = [];

          if (entry.query) {
            result.push({
              id: `${entry.messageId}-user`,
              type: "chat",
              role: "user",
              content: entry.query,
              timestamp: baseTime,
              ...meta,
            });
          }

          if (hasCommand) {
            result.push({
              id: `${entry.messageId}-command`,
              type: "command",
              command: entry.commandRan,
              output: entry.commandResponse,
              timestamp: entry.responsedAt || baseTime,
              ...meta,
            });
          }

          if (
            entry.response &&
            !entry.response.includes("A new session was started")
          ) {
            result.push({
              id: `${entry.messageId}-assistant`,
              type: "output",
              content: entry.response,
              timestamp: entry.responsedAt || baseTime,
              ...meta,
            });
          }

          return result;
        });

      // ✅ Prevent unnecessary re-render
      setMessages((prev) =>
        JSON.stringify(prev) === JSON.stringify(transformed)
          ? prev
          : transformed
      );

      setLoading(false);
    } catch (err) {
      console.error("Error fetching chat history", err);
      setMessages([]);
      setLoading(false);
    }
  }, []);

  // ✅ Polling (no loader flicker)
  useEffect(() => {
    fetchChatHistory();
    const interval = setInterval(fetchChatHistory, 5000);
    return () => clearInterval(interval);
  }, [fetchChatHistory]);

  // ✅ Smart auto-scroll (ONLY when new messages)
  useEffect(() => {
    if (loading) return;

    if (messages.length > prevMessageCountRef.current) {
      scrollToBottom();
    }

    prevMessageCountRef.current = messages.length;
  }, [messages, loading, scrollToBottom]);

  // ✅ GROUP BY ENTRY (IMPORTANT FIX)
  const sessions = Array.from(
    messages.reduce((map, msg) => {
      if (!map.has(msg.entryId)) map.set(msg.entryId, []);
      map.get(msg.entryId).push(msg);
      return map;
    }, new Map())
  )
    .map(([entryId, msgs]) => {
      const hasCommand = msgs.some((m) => m.hasCommand);
      const hasResponse = msgs.some((m) => m.hasCommandResponse);

      return {
        entryId,
        messages: msgs,
        hasCommand,
        hasResponse,
      };
    })
    .filter((session) => {
      if (filter === "all") return true;
      if (filter === "with-response")
        return session.hasCommand && session.hasResponse;
      if (filter === "without-response")
        return session.hasCommand && !session.hasResponse;
      return true;
    });

  return (
    <div className="container">
      <div className="chat-page glass-morphism">
        <header className="chat-header">
          <h1>OPENCLAW CHAT HISTORY</h1>
          <CommandFilter filter={filter} onFilterChange={setFilter} />
        </header>

        <main className="message-list">
          {sessions.map((session) => (
            <div key={session.entryId} className="session-group">
              <div className="conversation-thread">
                {session.messages.map((msg) => (
                  <MessageItem key={msg.id} message={msg} />
                ))}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="loader">Loading chat history...</div>
          ) : sessions.length === 0 ? (
            <div className="empty">No logs found.</div>
          ) : null}

          <div ref={chatEndRef} />
        </main>
      </div>
    </div>
  );
};

export default App;
