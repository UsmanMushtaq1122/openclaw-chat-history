import React, { useState } from 'react';
import { Send } from 'lucide-react';

const ChatInput = ({ onSend }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSend(query);
      setQuery('');
    }
  };

  return (
    <div className="chat-input-container">
      <form onSubmit={handleSubmit} className="input-wrapper">
        <input
          type="text"
          placeholder="Type your query here..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="send-button">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
