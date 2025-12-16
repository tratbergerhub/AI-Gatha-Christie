import React from "react";

function CharacterCard({ character, isActive, onSelect }) {
  // Sicherheits-Check, falls Daten noch laden
  if (!character) return null;

  return (
    <div
      className={`character-card ${isActive ? "active" : ""}`}
      onClick={onSelect}
    >
      <div className={`character-portrait ${character.id}-portrait`}>
        <div className="portrait-placeholder">
          {/* Fallback: Wenn initial fehlt, nehmen wir den ersten Buchstaben vom Namen */}
          {character.initial || character.name?.charAt(0) || "?"}
        </div>
      </div>

      {/* Fallback: Wenn fullName fehlt (API schickt nur 'name'), nehmen wir 'name' */}
      <h3 className="character-name">
        {character.fullName || character.name || "Unbekannt"}
      </h3>

      <p className="character-role">{character.role}</p>
    </div>
  );
}

export default CharacterCard;
