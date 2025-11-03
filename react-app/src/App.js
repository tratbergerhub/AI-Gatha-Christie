import React, { useState, useEffect } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import { CHARACTERS } from './components/GameScreen';
import { api } from './services/api';
import './App.css';

function App() {
  // State
  const [showIntro, setShowIntro] = useState(true);
  const [currentCharacter, setCurrentCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [clues, setClues] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load game state on mount
  useEffect(() => {
    loadGameState();
  }, []);

  const loadGameState = async () => {
    try {
      const state = await api.getState();
      setClues(state.clues || []);
    } catch (error) {
      console.error('Fehler beim Laden des Spielstands:', error);
    }
  };

  const handleStartInvestigation = () => {
    setShowIntro(false);
  };

  const handleSelectCharacter = (character) => {
    setCurrentCharacter(character.id);

    // Add greeting message
    setMessages([
      {
        sender: 'character',
        characterName: character.fullName,
        text: character.greeting
      }
    ]);
  };

  const handleReturnToSelection = () => {
    setCurrentCharacter(null);
    setMessages([]);
  };

  const handleSendMessage = async (messageText) => {
    if (!currentCharacter || isProcessing) return;

    // Add player message
    setMessages(prev => [
      ...prev,
      {
        sender: 'player',
        text: messageText
      }
    ]);

    setIsProcessing(true);

    try {
      // Call API
      const response = await api.sendMessage(currentCharacter, messageText);

      // Add character response
      const selectedChar = CHARACTERS.find(c => c.id === currentCharacter);
      setMessages(prev => [
        ...prev,
        {
          sender: 'character',
          characterName: selectedChar?.fullName,
          text: response.response || 'Ich... ich scheine nichts zu sagen zu haben.'
        }
      ]);

      // Update clues
      if (response.clues) {
        setClues(response.clues);
      }
    } catch (error) {
      console.error('Fehler beim Senden der Nachricht:', error);

      // Add error message
      setMessages(prev => [
        ...prev,
        {
          sender: 'character',
          characterName: 'System',
          text: `Ich... ich kann im Moment nicht antworten. Bitte versuchen Sie es erneut. (Fehler: ${error.message})`
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="App">
      {showIntro ? (
        <IntroScreen onStart={handleStartInvestigation} />
      ) : (
        <GameScreen
          currentCharacter={currentCharacter}
          onSelectCharacter={handleSelectCharacter}
          onReturnToSelection={handleReturnToSelection}
          messages={messages}
          onSendMessage={handleSendMessage}
          clues={clues}
          isProcessing={isProcessing}
        />
      )}
    </div>
  );
}

export default App;
