import React, { useState, useEffect } from "react";
import MainMenu from "./components/MainMenu";
import IntroScreen from "./components/IntroScreen";
import GameScreen from "./components/GameScreen";
import InstructionsScreen from "./components/InstructionsScreen";
import SettingsScreen from "./components/SettingsScreen";
import CreditsScreen from "./components/CreditsScreen";
// import { CHARACTERS } entfernt -> nutzen jetzt dynamische Daten
import { api } from "./services/api";
import "./App.css";

function App() {
  // --- STATE MANAGEMENT ---

  // Navigation
  const [currentScreen, setCurrentScreen] = useState("main-menu");

  // Game Logic
  const [currentCharId, setCurrentCharId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [clues, setClues] = useState([]); // FEHLTE VORHER
  const [isProcessing, setIsProcessing] = useState(false);

  // Dynamic Story Data
  const [storyData, setStoryData] = useState({
    title: "",
    intro: "",
    setting: "",
  });
  const [availableCharacters, setAvailableCharacters] = useState([]);
  const [loadingError, setLoadingError] = useState(null);

  // Winning/Losing
  const [gameResult, setGameResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Settings
  const [settings, setSettings] = useState({
    textSpeed: "normal",
    fontSize: "normal",
    autoScroll: true,
    showHints: true,
  });

  // --- INITIALISIERUNG ---

  useEffect(() => {
    loadGameData();
    loadSettings();
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const applyFontSize = () => {
    const root = document.documentElement;
    const sizes = {
      small: "14px",
      large: "18px",
      xlarge: "20px",
      normal: "16px",
    };
    root.style.fontSize = sizes[settings.fontSize] || "16px";
  };

  useEffect(() => {
    applyFontSize();
  }, [settings.fontSize, applyFontSize]);

  const loadGameData = async () => {
    try {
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

  // --- SETTINGS LOGIC ---

  const loadSettings = () => {
    try {
      const saved = localStorage.getItem("gameSettings");
      if (saved) setSettings(JSON.parse(saved));
    } catch (error) {
      console.error(error);
    }
  };

  const saveSettings = (newSettings) => {
    try {
      localStorage.setItem("gameSettings", JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error(error);
    }
  };

  // --- NAVIGATION HANDLERS ---

  const handleNewGame = () => {
    // Nur starten, wenn Daten da sind
    if (!storyData.title) {
      alert("Daten laden noch... bitte warten.");
      return;
    }
    setCurrentScreen("story-intro");
  };

  const handleStartInvestigation = () => {
    setCurrentScreen("game");
  };

  const handleReturnToMenu = () => {
    if (messages.length > 0) {
      if (!window.confirm("Fortschritt verwerfen und zum Menü?")) return;
    }
    setCurrentScreen("main-menu");
    setCurrentCharId(null);
    setMessages([]);
    setClues([]);
    setGameResult(null);
  };

  // --- GAMEPLAY HANDLERS ---

  const handleSelectCharacter = (charId) => {
    setCurrentCharId(charId);
    const character = availableCharacters.find((c) => c.id === charId);

    // Kleines System-Intro im Chat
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

    setMessages((prev) => [...prev, { sender: "player", text: messageText }]);
    setIsProcessing(true);

    try {
      const response = await api.sendMessage(currentCharId, messageText);

      setMessages((prev) => [
        ...prev,
        {
          sender: "character",
          characterName: response.character,
          text: response.response,
        },
      ]);

      // Clues updaten, falls neue kommen
      if (response.clues && response.clues.length > 0) {
        // Einfaches Zusammenführen der Clues (verhindert Duplikate)
        setClues((prev) => [...new Set([...prev, ...response.clues])]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "system", text: `Fehler: ${error.message}` },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- LÖSUNG & GENERIERUNG ---

  const handleSolveCase = async (suspectId) => {
    try {
      const result = await api.solveCase(suspectId);
      if (result.correct) {
        setGameResult("win");
        alert(result.message);
      } else {
        setGameResult("lose");
        alert(`${result.message} Der wahre Mörder war: ${result.killer_name}`);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGenerateNew = async () => {
    if (!window.confirm("Neuen Fall generieren? (Dauert ca. 2 Min)")) return;

    setIsGenerating(true);
    setGameResult(null);
    setMessages([]);
    setClues([]);
    setCurrentCharId(null);

    try {
      await api.generateNewStory();
      await loadGameData(); // Neue Daten holen
      setCurrentScreen("story-intro"); // Direkt zum neuen Intro springen
    } catch (error) {
      alert("Fehler: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // --- RENDER LOGIC ---

  // Globaler Lade-Screen beim ersten Start
  if (!storyData.title && !loadingError) {
    return (
      <div className="App">
        <div className="loading">Lade Fallakte...</div>
      </div>
    );
  }
  if (loadingError) {
    return (
      <div className="App">
        <div className="error">{loadingError}</div>
      </div>
    );
  }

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
        return (
          <IntroScreen
            title={storyData.title}
            introText={storyData.intro}
            setting={storyData.setting}
            onStart={handleStartInvestigation}
          />
        );

      case "game":
        return (
          <GameScreen
            characters={availableCharacters}
            // State Props
            currentCharacterId={currentCharId}
            messages={messages}
            clues={clues}
            isProcessing={isProcessing}
            gameResult={gameResult}
            // Handler Props
            onSelectCharacter={handleSelectCharacter}
            onReturnToSelection={handleReturnToSelection}
            onReturnToMenu={handleReturnToMenu}
            onSendMessage={handleSendMessage}
            onSolveCase={handleSolveCase}
            onNewGame={handleGenerateNew}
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

  return (
    <div className="App">
      {/* Das normale Spiel wird immer gerendert */}
      {renderScreen()}

      {/* Das Overlay wird nur angezeigt, wenn generiert wird */}
      {isGenerating && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <div className="loading-content">
            <h2>Ein neuer Fall wird konstruiert...</h2>
            <p>
              Die KI schreibt das Drehbuch, instruiert die Schauspieler und legt
              Beweise.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
