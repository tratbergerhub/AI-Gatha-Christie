import React from 'react';
import { formatSaveDate } from '../services/saveSystem';

function SaveSlotModal({
  isOpen,
  onClose,
  slots,
  mode, // 'save' or 'load'
  onSelectSlot,
  onDeleteSlot,
  currentStoryTitle,
}) {
  if (!isOpen) return null;

  const handleSlotClick = (slot) => {
    if (mode === 'load' && slot.isEmpty) return;
    onSelectSlot(slot.slotId);
  };

  const handleDelete = (e, slotId) => {
    e.stopPropagation();
    if (window.confirm('Diesen Spielstand wirklich löschen?')) {
      onDeleteSlot(slotId);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {mode === 'save' ? '💾 Spiel Speichern' : '📂 Spiel Laden'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="save-slots">
          {slots.map((slot) => (
            <div
              key={slot.slotId}
              className={`save-slot ${slot.isEmpty ? 'save-slot-empty' : ''}`}
              onClick={() => handleSlotClick(slot)}
              style={{
                cursor: mode === 'load' && slot.isEmpty ? 'not-allowed' : 'pointer',
                opacity: mode === 'load' && slot.isEmpty ? 0.4 : 1,
              }}
            >
              {slot.isEmpty ? (
                <>
                  <div className="save-slot-header">
                    <span className="save-slot-name">Speicherplatz {slot.slotId}</span>
                  </div>
                  <p className="save-slot-empty-text">
                    {mode === 'save' ? '— Klicken zum Speichern —' : '— Leer —'}
                  </p>
                </>
              ) : (
                <>
                  <div className="save-slot-header">
                    <span className="save-slot-name">{slot.storyTitle}</span>
                    <span className="save-slot-date">{formatSaveDate(slot.savedAt)}</span>
                  </div>
                  <div className="save-slot-info">
                    <span>{slot.storyYear}</span> • {slot.messageCount} Nachrichten • {slot.clueCount} Hinweise
                    {slot.characterName && <> • Zuletzt: {slot.characterName}</>}
                  </div>
                  <div className="save-slot-actions">
                    {mode === 'save' ? (
                      <button
                        className="slot-action-btn slot-action-save"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm('Diesen Spielstand überschreiben?')) {
                            onSelectSlot(slot.slotId);
                          }
                        }}
                      >
                        Überschreiben
                      </button>
                    ) : (
                      <button
                        className="slot-action-btn slot-action-load"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlot(slot.slotId);
                        }}
                      >
                        Laden
                      </button>
                    )}
                    <button
                      className="slot-action-btn slot-action-delete"
                      onClick={(e) => handleDelete(e, slot.slotId)}
                    >
                      Löschen
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {mode === 'save' && currentStoryTitle && (
          <p style={{
            marginTop: '1rem',
            fontSize: '0.85rem',
            color: '#8892b0',
            textAlign: 'center',
          }}>
            Aktueller Fall: <span style={{ color: '#64ffda' }}>{currentStoryTitle}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default SaveSlotModal;
