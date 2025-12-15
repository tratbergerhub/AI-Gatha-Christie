import React, { useState, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import InstructionsScreen from './components/InstructionsScreen';
import SettingsScreen from './components/SettingsScreen';
import CreditsScreen from './components/CreditsScreen';
import { CHARACTERS } from './components/GameScreen';
import { api } from './services/api';
import './App.css';

function App() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState('main-menu');

  // Game state
  const [currentCharacter, setCurrentCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [clues, setClues] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    textSpeed: 'normal',
    fontSize: 'normal',
    autoScroll: true,
    showHints: true
  });

  // Load game state and settings on mount
  useEffect(() => {
    loadGameState();
    loadSettings();
  }, []);

  // Apply font size when settings change
  useEffect(() => {
    applyFontSize();
  }, [settings.fontSize]);

  const loadGameState = async () => {
    try {
      const state = await api.getState();
      setClues(state.clues || []);
    } catch (error) {
      console.error('Fehler beim Laden des Spielstands:', error);
    }
  };

  const loadSettings = () => {
    try {
      const saved = localStorage.getItem('gameSettings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Fehler beim Laden der Einstellungen:', error);
    }
  };

  const saveSettings = (newSettings) => {
    try {
      localStorage.setItem('gameSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Fehler beim Speichern der Einstellungen:', error);
    }
  };

  const applyFontSize = () => {
    const root = document.documentElement;
    switch (settings.fontSize) {
      case 'small':
        root.style.fontSize = '14px';
        break;
      case 'large':
        root.style.fontSize = '18px';
        break;
      case 'xlarge':
        root.style.fontSize = '20px';
        break;
      default:
        root.style.fontSize = '16px';
    }
  };

  const handleNewGame = () => {
    setCurrentScreen('story-intro');
  };

  const handleStartInvestigation = () => {
    setCurrentScreen('game');
  };

  const handleReturnToMenu = () => {
    const hasClues = clues && clues.length > 0;

    if (hasClues) {
      const confirmed = window.confirm(
        'Möchten Sie wirklich zum Hauptmenü zurückkehren?\n\n' +
        'Ihr Fortschritt wird nicht gespeichert.\n' +
        'Sie können jederzeit ein neues Spiel starten.'
      );

      if (!confirmed) return;
    }

    setCurrentScreen('main-menu');
    setCurrentCharacter(null);
    setMessages([]);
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
        const hasNewClue = response.clues.length > clues.length;
        setClues(response.clues);

        // Play sound if new clue discovered
        if (hasNewClue && window.playSound) {
          window.playSound.clueFound();
        }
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

  // Render current screen
  const renderScreen = () => {
    switch (currentScreen) {
      case 'main-menu':
        return (
          <MainMenu
            onNewGame={handleNewGame}
            onInstructions={() => setCurrentScreen('instructions')}
            onSettings={() => setCurrentScreen('settings')}
            onCredits={() => setCurrentScreen('credits')}
          />
        );

      case 'story-intro':
        return <IntroScreen onStart={handleStartInvestigation} />;

      case 'game':
        return (
          <GameScreen
            currentCharacter={currentCharacter}
            onSelectCharacter={handleSelectCharacter}
            onReturnToSelection={handleReturnToSelection}
            onReturnToMenu={handleReturnToMenu}
            messages={messages}
            onSendMessage={handleSendMessage}
            clues={clues}
            isProcessing={isProcessing}
          />
        );

      case 'instructions':
        return <InstructionsScreen onBack={() => setCurrentScreen('main-menu')} />;

      case 'settings':
        return (
          <SettingsScreen
            onBack={() => setCurrentScreen('main-menu')}
            settings={settings}
            onSettingsChange={saveSettings}
          />
        );

      case 'credits':
        return <CreditsScreen onBack={() => setCurrentScreen('main-menu')} />;

      default:
        return <MainMenu onNewGame={handleNewGame} />;
    }
  };

  return (
    <div className="App">
      {renderScreen()}
    </div>
  );
}

export default App;
