import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquare, X, Send } from 'lucide-react';

const CHAT_SUGGESTIONS = [
  "What are the Age Band thresholds?",
  "Can the agent execute a markdown automatically?",
  "How is priority ranking calculated?",
  "What happens to unacknowledged notifications?"
];

export const Chatbot: React.FC = () => {
  const { chatOpen, toggleChat, chatMessages, chatTyping, sendChatMessage } = useApp();
  const [inputVal, setInputVal] = useState('');
  const chatBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chatMessages, chatTyping, chatOpen]);

  const handleSend = (text?: string) => {
    const val = text !== undefined ? text : inputVal;
    if (!val.trim()) return;
    sendChatMessage(val);
    if (text === undefined) setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      <div className="chat-fab" onClick={toggleChat}>
        <MessageSquare size={24} color="#fff" />
      </div>

      <div className={`chat-panel ${chatOpen ? 'open' : ''}`}>
        <div className="chat-head">
          <div className="chat-head-title">
            <span className="chat-status-dot"></span> Exception Assistant
            <span className="chat-close" onClick={(e) => { e.stopPropagation(); toggleChat(); }}>
              <X size={18} />
            </span>
          </div>
          <div className="chat-head-sub">
            SOP-grounded answers &middot; live platform data &middot; escalates to agent search when unsure
          </div>
        </div>

        <div className="chat-body" ref={chatBodyRef}>
          {chatMessages.map((m) => {
            if (m.from === 'user') {
              return (
                <div key={m.id} className="chat-msg user">
                  {m.text}
                </div>
              );
            }

            const cls = m.from === 'bot-fallback' ? 'chat-msg fallback' : 'chat-msg bot';
            return (
              <div key={m.id} className={cls}>
                <span dangerouslySetInnerHTML={{ __html: m.text }} />
                {m.url ? (
                  <div className="chat-source">
                    &#128269;{' '}
                    <a href={m.url} target="_blank" rel="noopener noreferrer">
                      {m.source} &rarr;
                    </a>
                  </div>
                ) : m.source ? (
                  <div className="chat-source">&#8505; Source: {m.source}</div>
                ) : null}
              </div>
            );
          })}

          {chatTyping && (
            <div className="chat-typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
        </div>

        <div className="chat-suggestions">
          {CHAT_SUGGESTIONS.map((s) => (
            <span key={s} className="chat-sugg-chip" onClick={() => handleSend(s)}>
              {s}
            </span>
          ))}
        </div>

        <div className="chat-input-row">
          <input
            type="text"
            placeholder="Ask about SOP, thresholds, approvals..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="chat-send-btn" onClick={() => handleSend()}>
            <Send size={15} color="#fff" />
          </button>
        </div>
      </div>
    </>
  );
};
