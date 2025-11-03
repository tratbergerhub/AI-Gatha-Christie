import React from 'react';

function EvidenceBoard({ clues }) {
  return (
    <div className="evidence-board">
      <h3 className="evidence-title">Gesammelte Beweise</h3>
      <div className="clues-list">
        {!clues || clues.length === 0 ? (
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
