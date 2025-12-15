import React, { useState, useRef, useEffect } from "react";
import ChatMessage from "./ChatMessage";

function Chat({
  currentCharacter,
  onSendMessage,
  messages = [],
  isProcessing,
}) {
  const [inputValue, setInputValue] = useState("");
  const chatContainerRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages, isProcessing]); // Scrollt auch, wenn der Lade-Indikator erscheint

  const handleSubmit = (e) => {
    // Verhindert das Neuladen der Seite, falls es in einem Formular ist
    if (e) e.preventDefault();

    if (inputValue.trim() && !isProcessing) {
      if (window.playSound) window.playSound.sendMessage();
      onSendMessage(inputValue.trim());
      setInputValue("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !isProcessing) {
      handleSubmit(e);
    }
  };

  return (
    <>
      <div className="chat-container" ref={chatContainerRef}>
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}

        {/* Lade-Animation (3 Punkte) */}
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
          onKeyDown={handleKeyDown} // Besser als onKeyPress
          disabled={isProcessing}
          autoFocus // Fokus direkt ins Feld setzen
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
