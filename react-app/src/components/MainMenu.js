import { useState, useEffect } from 'react';
import SaveSlotModal from './SaveSlotModal';
import { getSaveSlots, hasAnySaves, getMostRecentSaveInfo } from '../services/saveSystem';
import './MainMenu.css';

function MainMenu({
  onNewGame,
  onGenerateNew,
  onLoadGame,
  onInstructions,
  onSettings,
  onCredits,
  storyData,
}) {
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveSlots, setSaveSlots] = useState([]);
  const [recentSave, setRecentSave] = useState(null);

  // Load save slot info on mount
  useEffect(() => {
    setSaveSlots(getSaveSlots());
    setRecentSave(getMostRecentSaveInfo());
  }, []);

  const handleNewGame = () => {
    if (window.playSound) window.playSound.menuOpen();
    onNewGame();
  };

  const handleGenerateNew = () => {
    if (window.playSound) window.playSound.menuOpen();
    onGenerateNew();
  };

  const handleContinue = () => {
    if (window.playSound) window.playSound.menuOpen();
    if (recentSave) {
      onLoadGame(recentSave.slotId);
    }
  };

  const handleOpenLoadModal = () => {
    if (window.playSound) window.playSound.menuOpen();
    setSaveSlots(getSaveSlots()); // Refresh
    setShowLoadModal(true);
  };

  const handleLoadSlot = (slotId) => {
    setShowLoadModal(false);
    onLoadGame(slotId);
  };

  const handleDeleteSlot = (slotId) => {
    const { deleteSlot } = require('../services/saveSystem');
    deleteSlot(slotId);
    setSaveSlots(getSaveSlots()); // Refresh
    setRecentSave(getMostRecentSaveInfo());
  };

  const handleInstructions = () => {
    if (window.playSound) window.playSound.menuOpen();
    onInstructions();
  };

  const handleSettings = () => {
    if (window.playSound) window.playSound.menuOpen();
    onSettings();
  };

  const handleCredits = () => {
    if (window.playSound) window.playSound.menuOpen();
    onCredits();
  };

  const hasSaves = hasAnySaves();
  const hasStory = storyData?.title;

  return (
    <div className="main-menu-container">
      <div className="main-menu">
        {/* Header */}
        <div className="menu-header">
          <h1 className="game-logo">AI-Gatha Christie</h1>
          <p className="game-logo-sub">Interactive Mystery</p>

          {/* Current Story Info */}
          {hasStory ? (
            <div className="current-story-card">
              <p className="current-story-label">Aktueller Fall</p>
              <h2 className="current-story-title">{storyData.title}</h2>
              <div className="current-story-meta">
                <span className="story-meta-item">
                  Jahr: <span>{storyData.setting_year || '????'}</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="no-story-card">
              <p className="no-story-text">
                Kein Fall geladen. Generiere einen neuen Fall um zu beginnen!
              </p>
            </div>
          )}
        </div>

        {/* Menu Buttons */}
        <div className="menu-buttons">
          {/* Primary: Generate New Case */}
          <button className="menu-btn menu-btn-primary" onClick={handleGenerateNew}>
            <span className="btn-icon">✨</span>
            <div className="btn-text">
              <div>Neuen Fall Generieren</div>
              <div className="btn-subtitle">Erstellt eine neue Mystery (~2 Min.)</div>
            </div>
          </button>

          {/* Continue: Only show if saves exist */}
          {hasSaves && recentSave && (
            <button className="menu-btn menu-btn-continue" onClick={handleContinue}>
              <span className="btn-icon">▶️</span>
              <div className="btn-text">
                <div>Fortsetzen</div>
                <div className="btn-subtitle">
                  {recentSave.storyTitle} ({recentSave.storyYear})
                </div>
              </div>
            </button>
          )}

          {/* Play Current Story */}
          {hasStory && (
            <button className="menu-btn" onClick={handleNewGame}>
              <span className="btn-icon">🔍</span>
              <div className="btn-text">
                <div>Aktuellen Fall Starten</div>
                <div className="btn-subtitle">Beginnt von vorne</div>
              </div>
            </button>
          )}

          {/* Load Game */}
          {hasSaves && (
            <button className="menu-btn" onClick={handleOpenLoadModal}>
              <span className="btn-icon">📂</span>
              <div className="btn-text">
                <div>Spielstand Laden</div>
                <div className="btn-subtitle">{saveSlots.filter(s => !s.isEmpty).length} Spielstände</div>
              </div>
            </button>
          )}

          <div className="menu-divider" />

          {/* Instructions */}
          <button className="menu-btn" onClick={handleInstructions}>
            <span className="btn-icon">📖</span>
            <span className="btn-text">Spielanleitung</span>
          </button>

          {/* Settings */}
          <button className="menu-btn" onClick={handleSettings}>
            <span className="btn-icon">⚙️</span>
            <span className="btn-text">Einstellungen</span>
          </button>

          {/* Credits */}
          <button className="menu-btn" onClick={handleCredits}>
            <span className="btn-icon">ℹ️</span>
            <span className="btn-text">Über das Spiel</span>
          </button>
        </div>

        {/* Footer */}
        <div className="menu-footer">
          <p className="menu-footer-text">
            Powered by AI • Version 2.0
          </p>
        </div>
      </div>

      {/* Load Game Modal */}
      <SaveSlotModal
        isOpen={showLoadModal}
        onClose={() => setShowLoadModal(false)}
        slots={saveSlots}
        mode="load"
        onSelectSlot={handleLoadSlot}
        onDeleteSlot={handleDeleteSlot}
        currentStoryTitle={storyData?.title}
      />
    </div>
  );
}

export default MainMenu;
