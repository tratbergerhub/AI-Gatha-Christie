import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';

function Chat({ currentCharacter, onSendMessage, messages, isProcessing }) {
  const [inputValue, setInputValue] = useState('');
  const chatContainerRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !isProcessing) {
      if (window.playSound) window.playSound.sendMessage();
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isProcessing) {
      handleSubmit(e);
    }
  };

  return (
    <>
      <div className="chat-container" ref={chatContainerRef}>
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isProcessing && (
          <div className="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          placeholder="Geben Sie Ihre Frage ein..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isProcessing}
        />
        <button
          className="btn-send"
          onClick={handleSubmit}
          disabled={isProcessing || !inputValue.trim()}
        >
          Fragen
        </button>
      </div>
    </>
  );
}

export default Chat;
