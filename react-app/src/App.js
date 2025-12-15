import React, { useState, useEffect } from "react";
import IntroScreen from "./components/IntroScreen";
import GameScreen from "./components/GameScreen";
import { api } from "./services/api";
import "./App.css";

function App() {
  // State
  const [showIntro, setShowIntro] = useState(true);
  const [currentCharId, setCurrentCharId] = useState(null); // ID statt ganzes Objekt
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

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
  }, []);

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

  const handleStartInvestigation = () => {
    setShowIntro(false);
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

  return (
    <div className="App">
      {showIntro ? (
        <IntroScreen
          title={storyData.title}
          introText={storyData.intro}
          setting={storyData.setting} // <--- Das hier ist wichtig für das Datum oben!
          onStart={handleStartInvestigation}
        />
      ) : (
        <GameScreen
          // Alte Props
          characters={availableCharacters}
          currentCharacterId={currentCharId}
          onSelectCharacter={handleSelectCharacter}
          onReturnToSelection={handleReturnToSelection}
          messages={messages}
          onSendMessage={handleSendMessage}
          isProcessing={isProcessing}
          onSolveCase={handleSolveCase}
          onNewGame={handleGenerateNew}
          gameResult={gameResult}
        />
      )}
      {isGenerating && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <h2>Ein neuer Fall wird konstruiert...</h2>
          <p>
            Die KI schreibt das Drehbuch, instruiert die Schauspieler und legt
            Beweise.
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
