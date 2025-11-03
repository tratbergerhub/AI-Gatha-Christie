import React from 'react';
import CharacterCard from './CharacterCard';
import EvidenceBoard from './EvidenceBoard';
import Chat from './Chat';

const CHARACTERS = [
  {
    id: 'james',
    fullName: 'James Whitmore',
    role: 'Butler',
    initial: 'J',
    greeting: 'Guten Tag, Sir/Madam. Ich stehe zu Ihrer Verfügung. Wie kann ich Ihnen bei Ihren Ermittlungen behilflich sein?'
  },
  {
    id: 'margaret',
    fullName: 'Margaret Greenfield',
    role: 'Gärtnerin',
    initial: 'M',
    greeting: 'Detektiv. Ich nehme an, Sie wollen mir ein paar Fragen stellen. Dann legen Sie mal los.'
  },
  {
    id: 'eleanor',
    fullName: 'Lady Eleanor Ashford',
    role: 'Hausherrin',
    initial: 'E',
    greeting: 'Detektiv. Ich vertraue darauf, dass Sie diese Untersuchung mit äußerster Diskretion durchführen werden. Was möchten Sie wissen?'
  }
];

function GameScreen({
  currentCharacter,
  onSelectCharacter,
  onReturnToSelection,
  messages,
  onSendMessage,
  clues,
  isProcessing
}) {
  const selectedChar = CHARACTERS.find(c => c.id === currentCharacter);

  return (
    <div className="screen active">
      <div className="game-container">
        {/* Left Panel - Character Selection */}
        <div className="left-panel">
          <h2 className="panel-title">Verdächtige & Zeugen</h2>
          <div className="character-list">
            {CHARACTERS.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                isActive={currentCharacter === character.id}
                onSelect={() => onSelectCharacter(character)}
              />
            ))}
          </div>
          <EvidenceBoard clues={clues} />
        </div>

        {/* Right Panel - Chat Interface */}
        <div className="right-panel">
          <div className="chat-header">
            <h2 id="chat-title">
              {currentCharacter
                ? `Verhör: ${selectedChar?.fullName}`
                : 'Wählen Sie eine Person für das Verhör'}
            </h2>
            {currentCharacter && (
              <button className="btn-small" onClick={onReturnToSelection}>
                Zurück zur Auswahl
              </button>
            )}
          </div>

          {!currentCharacter ? (
            <div className="chat-container">
              <div className="welcome-message">
                <p>Wählen Sie einen Verdächtigen oder Zeugen aus dem linken Bereich, um mit dem Verhör zu beginnen.</p>
                <p className="hint">Achten Sie genau auf die Antworten - sie könnten wichtige Beweise enthüllen.</p>
              </div>
            </div>
          ) : (
            <Chat
              currentCharacter={currentCharacter}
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
export { CHARACTERS };
