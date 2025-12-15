import React, { useState, useEffect } from "react";
import MainMenu from "./components/MainMenu";
import IntroScreen from "./components/IntroScreen";
import GameScreen from "./components/GameScreen";
import InstructionsScreen from "./components/InstructionsScreen";
import SettingsScreen from "./components/SettingsScreen";
import CreditsScreen from "./components/CreditsScreen";
import { CHARACTERS } from "./components/GameScreen";
import { api } from "./services/api";
import "./App.css";

function App() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState("main-menu");

  // Game state
  const [currentCharId, setCurrentCharId] = useState(null); // ID statt ganzes Objekt
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    textSpeed: "normal",
    fontSize: "normal",
    autoScroll: true,
    showHints: true,
  });

  // Load game state and settings on mount
  // NEUE STATES für dynamische Daten
  const [storyData, setStoryData] = useState({
    title: "",
    intro: "",
    setting: "",
  });
  const [availableCharacters, setAvailableCharacters] = useState([]);
  const [loadingError, setLoadingError] = useState(null);

  const [gameResult, setGameResult] = useState(null); // null, 'win', 'lose'
  const [isGenerating, setIsGenerating] = useState(false);

  // 1. Lade alles beim Start (Story + Charaktere)
  useEffect(() => {
    loadGameData();
    loadSettings();
  }, []);

  // Apply font size when settings change
  useEffect(() => {
    applyFontSize();
  }, [settings.fontSize]);

  // Apply font size when settings change
  useEffect(() => {
    applyFontSize();
  }, [settings.fontSize]);

  const loadGameData = async () => {
    try {
      // Wir holen Story-Infos UND Charakter-Liste parallel
      const [storyInfo, charList] = await Promise.all([
        api.getStoryIntro(),
        api.getCharacters(),
      ]);

      setStoryData(storyInfo);
      setAvailableCharacters(charList);
    } catch (error) {
      console.error("Fehler beim Laden:", error);
      setLoadingError("Verbindung zum Server fehlgeschlagen. Läuft server.py?");
    }
  };

  const loadSettings = () => {
    try {
      const saved = localStorage.getItem("gameSettings");
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Fehler beim Laden der Einstellungen:", error);
    }
  };

  const saveSettings = (newSettings) => {
    try {
      localStorage.setItem("gameSettings", JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Fehler beim Speichern der Einstellungen:", error);
    }
  };

  const applyFontSize = () => {
    const root = document.documentElement;
    switch (settings.fontSize) {
      case "small":
        root.style.fontSize = "14px";
        break;
      case "large":
        root.style.fontSize = "18px";
        break;
      case "xlarge":
        root.style.fontSize = "20px";
        break;
      default:
        root.style.fontSize = "16px";
    }
  };

  const handleNewGame = () => {
    setCurrentScreen("story-intro");
  };

  const loadSettings = () => {
    try {
      const saved = localStorage.getItem("gameSettings");
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Fehler beim Laden der Einstellungen:", error);
    }
  };

  const saveSettings = (newSettings) => {
    try {
      localStorage.setItem("gameSettings", JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Fehler beim Speichern der Einstellungen:", error);
    }
  };

  const applyFontSize = () => {
    const root = document.documentElement;
    switch (settings.fontSize) {
      case "small":
        root.style.fontSize = "14px";
        break;
      case "large":
        root.style.fontSize = "18px";
        break;
      case "xlarge":
        root.style.fontSize = "20px";
        break;
      default:
        root.style.fontSize = "16px";
    }
  };

  const handleNewGame = () => {
    setCurrentScreen("story-intro");
  };

  const handleStartInvestigation = () => {
    setCurrentScreen("game");
  };

  const handleReturnToMenu = () => {
    const hasClues = clues && clues.length > 0;

    if (hasClues) {
      const confirmed = window.confirm(
        "Möchten Sie wirklich zum Hauptmenü zurückkehren?\n\n" +
          "Ihr Fortschritt wird nicht gespeichert.\n" +
          "Sie können jederzeit ein neues Spiel starten."
      );

      if (!confirmed) return;
    }

    setCurrentScreen("main-menu");
    setCurrentCharacter(null);
    setMessages([]);
  };

  const handleSelectCharacter = (charId) => {
    setCurrentCharId(charId);

    // Finde den Namen für die Anzeige
    const character = availableCharacters.find((c) => c.id === charId);

    // Reset Chat für neuen Charakter
    // (Optional: Wenn du willst, dass die KI zuerst spricht, müsstest du hier einen API Call machen)
    setMessages([
      {
        sender: "system",
        text: `Du beginnst ein Gespräch mit ${
          character ? character.name : "Unbekannt"
        }.`,
      },
    ]);
  };

  const handleReturnToSelection = () => {
    setCurrentCharId(null);
    setMessages([]);
  };

  const handleSendMessage = async (messageText) => {
    if (!currentCharId || isProcessing) return;

    // 1. Spieler-Nachricht anzeigen
    setMessages((prev) => [
      ...prev,
      {
        sender: "player",
        text: messageText,
      },
    ]);

    setIsProcessing(true);

    try {
      // 2. API Aufruf an dein Python Backend
      const response = await api.sendMessage(currentCharId, messageText);

      // 3. Antwort anzeigen
      setMessages((prev) => [
        ...prev,
        {
          sender: "character",
          characterName: response.character, // Kommt jetzt vom Server
          text: response.response,
        },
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
      console.error("Fehler beim Senden:", error);
      setMessages((prev) => [
        ...prev,
        {
          sender: "system",
          text: `Fehler: ${error.message}. Ist das Backend an?`,
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Lade-Bildschirm, falls Daten noch fehlen
  if (!storyData.title && !loadingError) {
    return (
      <div className="App">
        <div className="loading">Lade Fallakte...</div>
      </div>
    );
  }

  // Fehler-Bildschirm
  if (loadingError) {
    return (
      <div className="App">
        <div className="error">{loadingError}</div>
      </div>
    );
  }

  // NEU: Logik für "Fall lösen"
  const handleSolveCase = async (suspectId) => {
    try {
      const result = await api.solveCase(suspectId);

      if (result.correct) {
        setGameResult("win");
        alert(result.message); // Oder schöneres UI
      } else {
        setGameResult("lose");
        alert(`${result.message} Der wahre Mörder war: ${result.killer_name}`);
      }
    } catch (error) {
      console.error("Fehler beim Lösen:", error);
    }
  };

  // NEU: Logik für "Neuer Fall"
  const handleGenerateNew = async () => {
    if (!window.confirm("Das dauert ca. 2 Minuten. Starten?")) return;

    setIsGenerating(true);
    setGameResult(null); // Reset Ergebnis
    setMessages([]); // Chat leeren
    setCurrentCharId(null);

    try {
      await api.generateNewStory();
      // Nach dem Generieren laden wir die neuen Daten
      await loadGameData();
      setShowIntro(true); // Zeige wieder das Zeitungs-Intro
    } catch (error) {
      alert("Fehler beim Generieren: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Render current screen
  const renderScreen = () => {
    switch (currentScreen) {
      case "main-menu":
        return (
          <MainMenu
            onNewGame={handleNewGame}
            onInstructions={() => setCurrentScreen("instructions")}
            onSettings={() => setCurrentScreen("settings")}
            onCredits={() => setCurrentScreen("credits")}
          />
        );

      case "story-intro":
        return <IntroScreen onStart={handleStartInvestigation} />;

      case "game":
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

      case "instructions":
        return (
          <InstructionsScreen onBack={() => setCurrentScreen("main-menu")} />
        );

      case "settings":
        return (
          <SettingsScreen
            onBack={() => setCurrentScreen("main-menu")}
            settings={settings}
            onSettingsChange={saveSettings}
          />
        );

      case "credits":
        return <CreditsScreen onBack={() => setCurrentScreen("main-menu")} />;

      default:
        return <MainMenu onNewGame={handleNewGame} />;
    }
  };

  return <div className="App">{renderScreen()}</div>;
}

export default App;
