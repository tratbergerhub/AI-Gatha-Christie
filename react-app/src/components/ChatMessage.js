import React from "react";

function ChatMessage({ message }) {
  // Sicherheit: Falls message leer ist, nichts rendern
  if (!message) return null;

  const isPlayer = message.sender === "player";

  // Optional: Falls es eine System-Nachricht ist (Fehler etc.), behandeln wir sie wie einen Charakter
  // oder du könntest hier eine extra Klasse 'message-system' hinzufügen.
  const msgClass = isPlayer ? "message-player" : "message-character";

  return (
    <div className={`message ${msgClass}`}>
      <div className="message-content">
        <div className="message-label">
          {isPlayer ? "Detektiv (Sie)" : message.characterName || "Unbekannt"}
        </div>
        <div className="message-text">{message.text}</div>
      </div>
    </div>
  );
}

export default ChatMessage;
