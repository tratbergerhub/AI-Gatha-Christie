import React from 'react';

function CreditsScreen({ onBack }) {
  const handleBack = () => {
    if (window.playSound) window.playSound.buttonClick();
    onBack();
  };

  return (
    <div className="screen active">
      <div className="credits-panel">
        <h2 className="panel-header">ℹ️ Über das Spiel</h2>

        <div className="credits-content">
          <div className="credit-section">
            <h3> Das Ashford Manor Mysterium</h3>
            <p>Ein interaktives KI-gestütztes Krimispiel im Stil von Agatha Christie</p>
          </div>

          <div className="credit-section">
            <h3> Konzept & Design</h3>
            <p>Vintage 1930er Detective Noir Aesthetic</p>
            <p>Inspiriert von klassischen Kriminalromanen</p>
          </div>

          <div className="credit-section">
            <h3> Technologie</h3>
            <p>KI-gesteuerte Charaktere mit individuellen Persönlichkeiten</p>
            <p>Dynamische Konversationen basierend auf LLM-Technologie</p>
          </div>

          <div className="credit-section">
            <h3> Projekt</h3>
            <p>Data Science Projekt - FH St. Pölten</p>
            <p>Version 0.4 - 2025</p>
          </div>
        </div>

        <button className="btn-vintage" onClick={handleBack}>Zurück zum Hauptmenü</button>
      </div>
    </div>
  );
}

export default CreditsScreen;
