import React from 'react';
import ReactMarkdown from 'react-markdown';

const MessageItem = ({ message }) => {
  const { type, role, content, command, output, timestamp } = message;

  // ✅ USER INPUT
  if (type === 'chat' && role === 'user') {
    return (
      <div className="message-wrapper user">
        <div className="chat-bubble user">
          <div className="label">User</div>
          <div className="content">{content}</div>
          <div className="time">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    );
  }

  // ✅ ASSISTANT OUTPUT (NOW SAME STYLE AS USER 🔥)
  if (type === 'output') {
    return (
      <div className="message-wrapper assistant">
        <div className="chat-bubble assistant">
          <div className="label">Assistant</div>

          <div className="content">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>

          <div className="time">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    );
  }

  // ✅ COMMAND EXECUTION (UNCHANGED)
  if (type === 'command') {
    return (
      <div className="message-wrapper command">
        <div className="command-box">

          <div className="command-title">⚡ Command Execution</div>

          <div className="command-section">
            <strong>Command:</strong>
            <pre>{command}</pre>
          </div>

          <div className="command-section">
            <strong>Output:</strong>
            <pre>{output || 'No response'}</pre>
          </div>

          <div className="time">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>

        </div>
      </div>
    );
  }

  return null;
};

export default MessageItem;