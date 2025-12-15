import React from "react";

// Wir setzen 'clues = []' als Standardwert, falls die API noch lädt oder null zurückgibt.
function EvidenceBoard({ clues = [] }) {
  return (
    <div className="evidence-board">
      <h3 className="evidence-title">Gesammelte Beweise</h3>
      <div className="clues-list">
        {/* Die Logik bleibt gleich: Wenn leer, zeige Platzhalter */}
        {clues.length === 0 ? (
          <p className="no-clues">Noch keine Beweise gefunden...</p>
        ) : (
          clues.map((clue, index) => (
            <div key={index} className="clue-item">
              {clue}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default EvidenceBoard;
