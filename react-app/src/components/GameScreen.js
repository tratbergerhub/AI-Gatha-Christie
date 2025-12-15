import React, { useState } from "react";
import CharacterCard from "./CharacterCard";
import Chat from "./Chat";
// EvidenceBoard Import LÖSCHEN

function GameScreen({
  characters = [],
  currentCharacterId,
  onSelectCharacter,
  onReturnToSelection,
  messages,
  onSendMessage,
  isProcessing,
  // NEUE PROPS:
  onSolveCase, // Funktion zum Lösen
  onNewGame, // Funktion für neues Spiel
  gameResult, // Ergebnis (null, 'win', 'lose')
}) {
  const selectedChar = characters.find((c) => c.id === currentCharacterId);

  // Kleines State für das "Anklage"-Menü
  const [showAccuseMenu, setShowAccuseMenu] = useState(false);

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
                onSelect={() => onSelectCharacter(character.id)}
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
            {selectedChar && (
              <button className="btn-small" onClick={onReturnToSelection}>
                Zurück
              </button>
            )}
          </div>

          {!selectedChar ? (
            <div className="chat-container">
              <div className="welcome-message">
                <p>Befragen Sie die Verdächtigen.</p>
                <p>
                  Wenn Sie genug Beweise haben, klicken Sie links auf "FALL
                  LÖSEN".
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
    </div>
  );
}

export default GameScreen;
