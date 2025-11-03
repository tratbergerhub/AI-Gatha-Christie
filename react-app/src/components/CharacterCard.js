import React from 'react';

function CharacterCard({ character, isActive, onSelect }) {
  return (
    <div
      className={`character-card ${isActive ? 'active' : ''}`}
      onClick={onSelect}
    >
      <div className={`character-portrait ${character.id}-portrait`}>
        <div className="portrait-placeholder">{character.initial}</div>
      </div>
      <h3 className="character-name">{character.fullName}</h3>
      <p className="character-role">{character.role}</p>
    </div>
  );
}

export default CharacterCard;
