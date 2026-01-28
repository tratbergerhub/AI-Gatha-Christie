import { useState, useEffect } from 'react';
import './GeneratingScreen.css';

// Mystery-themed loading messages
const LOADING_MESSAGES = [
  "Die Schatten verdichten sich...",
  "Ein Verdächtiger betritt den Raum...",
  "Geheimnisse werden enthüllt...",
  "Die Beweise werden zusammengetragen...",
  "Der Fall nimmt Gestalt an...",
  "Motive werden untersucht...",
  "Alibis werden überprüft...",
  "Die Wahrheit liegt im Verborgenen...",
  "Jeder hat etwas zu verbergen...",
  "Die Atmosphäre wird dichter...",
  "Die Puzzleteile fügen sich zusammen...",
  "Ein Geheimnis wartet darauf, gelüftet zu werden...",
];

// Generation phases to show user what's happening
const GENERATION_PHASES = [
  { label: 'Szenario wird erfunden', icon: '🎭' },
  { label: 'Story-Bibel wird geschrieben', icon: '📖' },
  { label: 'Fall-Akte wird erstellt', icon: '📋' },
  { label: 'Verdächtige werden generiert', icon: '👤' },
];

function GeneratingScreen({ isGenerating, onCancel }) {
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);

  // Track elapsed time
  useEffect(() => {
    if (!isGenerating) {
      setElapsedTime(0);
      setCurrentPhase(0);
      return;
    }

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isGenerating]);

  // Cycle through phases based on elapsed time
  useEffect(() => {
    if (!isGenerating) return;

    // Change phase roughly every 30 seconds
    const phaseInterval = setInterval(() => {
      setCurrentPhase((prev) => (prev + 1) % GENERATION_PHASES.length);
    }, 30000);

    return () => clearInterval(phaseInterval);
  }, [isGenerating]);

  // Rotate loading messages
  useEffect(() => {
    if (!isGenerating) return;

    const messageInterval = setInterval(() => {
      setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
    }, 4000);

    return () => clearInterval(messageInterval);
  }, [isGenerating]);

  if (!isGenerating) return null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const phase = GENERATION_PHASES[currentPhase];

  return (
    <div className="generating-overlay">
      <div className="generating-content">
        {/* Header */}
        <div className="generating-header">
          <div className="generating-icon">🔮</div>
          <h1 className="generating-title">Fall wird generiert</h1>
          <p className="generating-subtitle">{loadingMessage}</p>
        </div>

        {/* Indeterminate Progress Bar */}
        <div className="progress-section">
          <div className="progress-bar-container indeterminate">
            <div className="progress-bar-indeterminate" />
          </div>
        </div>

        {/* Current Phase */}
        <div className="current-phase">
          <span className="phase-icon">{phase.icon}</span>
          <span className="phase-label">{phase.label}</span>
          <span className="phase-spinner">
            <span className="spinner-dot"></span>
            <span className="spinner-dot"></span>
            <span className="spinner-dot"></span>
          </span>
        </div>

        {/* Timer */}
        <div className="elapsed-time">
          <span className="time-icon">⏱️</span>
          <span>Vergangene Zeit: {formatTime(elapsedTime)}</span>
        </div>

        {/* Tips */}
        <div className="generating-tips">
          <p className="tip-title">💡 Wusstest du?</p>
          <p className="tip-text">
            Jeder generierte Fall hat einzigartige Charaktere, Motive und Beweise.
            Die KI erstellt eine komplette "Story-Bibel" mit über 2000 Wörtern
            Hintergrundgeschichte für jeden Verdächtigen.
          </p>
        </div>

        {/* Cancel Button */}
        {onCancel && (
          <button className="cancel-btn" onClick={onCancel}>
            Abbrechen
          </button>
        )}
      </div>
    </div>
  );
}

export default GeneratingScreen;
