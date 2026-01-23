import React, { useState } from "react";
import CharacterCard from "./CharacterCard";
import Chat from "./Chat";
import SaveSlotModal from "./SaveSlotModal";
import { getSaveSlots } from "../services/saveSystem";

function GameScreen({
  characters = [],
  currentCharacterId,
  onSelectCharacter,
  onReturnToSelection,
  onReturnToMenu,
  messages,
  onSendMessage,
  isProcessing,
  // NEUE PROPS:
  onSolveCase, // Funktion zum Lösen
  onNewGame, // Funktion für neues Spiel
  gameResult, // Ergebnis (null, 'win', 'lose')
  onSaveGame, // Funktion zum Speichern
  storyTitle, // Aktueller Story-Titel
}) {
  const selectedChar = characters.find((c) => c.id === currentCharacterId);

  // Kleines State für das "Anklage"-Menü
  const [showAccuseMenu, setShowAccuseMenu] = useState(false);

  // Save modal state
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveSlots, setSaveSlots] = useState([]);

  const handleSelectCharacter = (character) => {
    if (window.playSound) window.playSound.characterSelect();
    if (window.playSound) {
      // Play door open sound after a short delay for character entrance
      setTimeout(() => window.playSound.doorOpen(), 300);
    }
    onSelectCharacter(character);
  };

  const handleReturnToSelection = () => {
    if (window.playSound) window.playSound.buttonClick();
    onReturnToSelection();
  };

  const handleReturnToMenu = () => {
    if (window.playSound) window.playSound.buttonClick();
    onReturnToMenu();
  };

  const handleOpenSaveModal = () => {
    if (window.playSound) window.playSound.buttonClick();
    setSaveSlots(getSaveSlots());
    setShowSaveModal(true);
  };

  const handleSaveSlot = (slotId) => {
    if (onSaveGame) {
      onSaveGame(slotId);
    }
    setShowSaveModal(false);
  };

  const handleDeleteSlot = (slotId) => {
    const { deleteSlot } = require("../services/saveSystem");
    deleteSlot(slotId);
    setSaveSlots(getSaveSlots());
  };

  return (
    <div className="screen active">
      <div className="game-container">
        {/* --- LINKES PANEL --- */}
        <div className="left-panel">
          <h2 className="panel-title">Verdächtige</h2>

          <div className="character-list">
            {characters.map((character) => (
              <CharacterCard
                key={character.id}
                character={{
                  ...character,
                  fullName: character.name,
                  initial: character.name.charAt(0),
                }}
                isActive={currentCharacterId === character.id}
                onSelect={() => handleSelectCharacter(character.id)}
              />
            ))}
          </div>

          {/* HIER WAR FRÜHER DAS EVIDENCE BOARD */}

          {/* NEU: ACTION BEREICH (Ganz unten links) */}
          <div
            className="action-area"
            style={{
              marginTop: "auto",
              paddingTop: "20px",
              borderTop: "1px solid #ccc",
            }}
          >
            {/* Fall 1: Spiel läuft noch */}
            {!gameResult && (
              <>
                {!showAccuseMenu ? (
                  <button
                    className="btn-solve"
                    onClick={() => setShowAccuseMenu(true)}
                  >
                    FALL LÖSEN ⚖️
                  </button>
                ) : (
                  <div className="accuse-menu">
                    <h3>Wen klagen Sie an?</h3>
                    {characters.map((char) => (
                      <button
                        key={char.id}
                        className="btn-accuse-option"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Sind Sie sicher, dass ${char.name} der Mörder ist?`
                            )
                          ) {
                            onSolveCase(char.id);
                            setShowAccuseMenu(false);
                          }
                        }}
                      >
                        {char.name}
                      </button>
                    ))}
                    <button
                      className="btn-cancel"
                      onClick={() => setShowAccuseMenu(false)}
                    >
                      Abbrechen
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Fall 2: Spiel ist vorbei (Gewonnen oder Verloren) */}
            {gameResult && (
              <div className={`result-box ${gameResult}`}>
                <h3>
                  {gameResult === "win" ? "🏆 GEWONNEN!" : "💀 VERLOREN!"}
                </h3>
                <button className="btn-new-game" onClick={onNewGame}>
                  Neuen Fall generieren 🔄
                </button>
              </div>
            )}
          </div>
        </div>

        {/* --- RECHTES PANEL (Bleibt gleich) --- */}
        <div className="right-panel">
          <div className="chat-header">
            <h2 id="chat-title">
              {selectedChar
                ? `Verhör: ${selectedChar.name}`
                : "Wählen Sie eine Person"}
            </h2>
            <div className="header-buttons">
              {selectedChar && (
                <button className="btn-small" onClick={handleReturnToSelection}>
                  Zurück
                </button>
              )}
              <button
                className="btn-small"
                onClick={handleOpenSaveModal}
                title="Spiel speichern"
              >
                💾 Speichern
              </button>
              <button
                className="btn-small btn-menu"
                onClick={handleReturnToMenu}
              >
                📋 Hauptmenü
              </button>
            </div>
          </div>

          {!selectedChar ? (
            <div className="chat-container">
              <div className="welcome-message">
                <p>
                  Wähle einen Verdächtigen oder Zeugen aus dem linken Bereich,
                  um mit dem Verhör zu beginnen.
                </p>
                <p className="hint">
                  Achte genau auf die Antworten - sie könnten wichtige Beweise
                  enthüllen.
                </p>
              </div>
            </div>
          ) : (
            <Chat
              currentCharacter={selectedChar.id}
              onSendMessage={onSendMessage}
              messages={messages}
              isProcessing={isProcessing}
            />
          )}
        </div>
      </div>

      {/* Save Game Modal */}
      <SaveSlotModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        slots={saveSlots}
        mode="save"
        onSelectSlot={handleSaveSlot}
        onDeleteSlot={handleDeleteSlot}
        currentStoryTitle={storyTitle}
      />
    </div>
  );
}

export default GameScreen;
