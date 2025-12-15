import React from 'react';

function InstructionsScreen({ onBack }) {
  const handleBack = () => {
    if (window.playSound) window.playSound.buttonClick();
    onBack();
  };

  return (
    <div className="screen active">
      <div className="instructions-panel">
        <h2 className="panel-header"> Spielanleitung</h2>

        <div className="instructions-content">
          <div className="instruction-section">
            <h3> Spielziel</h3>
            <p>Befrage die drei Verdächtigen und finde Beweise, um das Mysterium um den Tod von Lord Ashford zu lösen.</p>
          </div>

          <div className="instruction-section">
            <h3> Steuerung</h3>
            <ul>
              <li>Wähle einen Charakter aus der linken Spalte</li>
              <li>Gib die Fragen in das Textfeld ein</li>
              <li>Achte auf Hinweise in den Antworten</li>
              <li>Gefundene Beweise erscheinen im Beweisbrett</li>
            </ul>
          </div>

          <div className="instruction-section">
            <h3> Die Charaktere</h3>
            <ul>
              <li><strong>James Whitmore</strong> - Der loyale Butler, seit 20 Jahren im Dienst</li>
              <li><strong>Margaret Greenfield</strong> - Die bodenständige Gärtnerin</li>
              <li><strong>Lady Eleanor Ashford</strong> - Die elegante Witwe</li>
            </ul>
          </div>

          <div className="instruction-section">
            <h3> Tipps</h3>
            <ul>
              <li>Stelle spezifische Fragen zur Tatnacht</li>
              <li>Achte auf Widersprüche zwischen den Aussagen</li>
              <li>Stelle Fragen nach Orten, Beziehungen und Beobachtungen</li>
              <li>Sei hartnäckig bei ausweichenden Antworten</li>
            </ul>
          </div>
        </div>

        <button className="btn-vintage" onClick={handleBack}>Zurück zum Hauptmenü</button>
      </div>
    </div>
  );
}

export default InstructionsScreen;
