import React from 'react';

function ChatMessage({ message }) {
  const isPlayer = message.sender === 'player';

  return (
    <div className={`message ${isPlayer ? 'message-player' : 'message-character'}`}>
      <div className="message-content">
        <div className="message-label">
          {isPlayer ? 'Detektiv (Sie)' : message.characterName || 'Charakter'}
        </div>
        <div className="message-text">{message.text}</div>
      </div>
    </div>
  );
}

export default ChatMessage;
