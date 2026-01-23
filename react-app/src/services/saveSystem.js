/**
 * Save System - Manages save slots for game progress
 * Stores data in localStorage with multiple named slots
 */

const SAVE_KEY_PREFIX = 'aigatha_save_';
const SAVE_INDEX_KEY = 'aigatha_save_index';
const MAX_SLOTS = 5;

/**
 * Get all save slot metadata (without full game data)
 * @returns {Array} Array of save slot info objects
 */
export function getSaveSlots() {
  const slots = [];

  for (let i = 1; i <= MAX_SLOTS; i++) {
    const slotKey = `${SAVE_KEY_PREFIX}${i}`;
    const savedData = localStorage.getItem(slotKey);

    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        slots.push({
          slotId: i,
          isEmpty: false,
          storyTitle: data.storyData?.title || 'Unbekannter Fall',
          storyYear: data.storyData?.setting_year || '????',
          savedAt: data.savedAt || null,
          characterName: data.currentCharacterName || null,
          messageCount: data.messages?.length || 0,
          clueCount: data.clues?.length || 0,
        });
      } catch (e) {
        // Corrupted save, treat as empty
        slots.push({
          slotId: i,
          isEmpty: true,
        });
      }
    } else {
      slots.push({
        slotId: i,
        isEmpty: true,
      });
    }
  }

  return slots;
}

/**
 * Save game state to a specific slot
 * @param {number} slotId - Slot number (1-5)
 * @param {Object} gameState - The game state to save
 * @returns {boolean} Success status
 */
export function saveToSlot(slotId, gameState) {
  if (slotId < 1 || slotId > MAX_SLOTS) {
    console.error('Invalid slot ID:', slotId);
    return false;
  }

  const slotKey = `${SAVE_KEY_PREFIX}${slotId}`;

  const saveData = {
    // Story info
    storyData: gameState.storyData,

    // Characters
    characters: gameState.characters,

    // Game progress
    currentCharacterId: gameState.currentCharacterId,
    currentCharacterName: gameState.currentCharacterName,
    messages: gameState.messages,
    clues: gameState.clues,

    // Meta
    savedAt: new Date().toISOString(),
    version: '1.0',
  };

  try {
    localStorage.setItem(slotKey, JSON.stringify(saveData));
    console.log(`Game saved to slot ${slotId}`);
    return true;
  } catch (e) {
    console.error('Failed to save game:', e);
    return false;
  }
}

/**
 * Load game state from a specific slot
 * @param {number} slotId - Slot number (1-5)
 * @returns {Object|null} The saved game state or null if not found
 */
export function loadFromSlot(slotId) {
  if (slotId < 1 || slotId > MAX_SLOTS) {
    console.error('Invalid slot ID:', slotId);
    return null;
  }

  const slotKey = `${SAVE_KEY_PREFIX}${slotId}`;
  const savedData = localStorage.getItem(slotKey);

  if (!savedData) {
    console.log(`No save found in slot ${slotId}`);
    return null;
  }

  try {
    const data = JSON.parse(savedData);
    console.log(`Game loaded from slot ${slotId}`);
    return data;
  } catch (e) {
    console.error('Failed to load save:', e);
    return null;
  }
}

/**
 * Delete a save slot
 * @param {number} slotId - Slot number (1-5)
 * @returns {boolean} Success status
 */
export function deleteSlot(slotId) {
  if (slotId < 1 || slotId > MAX_SLOTS) {
    console.error('Invalid slot ID:', slotId);
    return false;
  }

  const slotKey = `${SAVE_KEY_PREFIX}${slotId}`;

  try {
    localStorage.removeItem(slotKey);
    console.log(`Slot ${slotId} deleted`);
    return true;
  } catch (e) {
    console.error('Failed to delete slot:', e);
    return false;
  }
}

/**
 * Check if any saves exist
 * @returns {boolean} True if at least one save exists
 */
export function hasAnySaves() {
  const slots = getSaveSlots();
  return slots.some(slot => !slot.isEmpty);
}

/**
 * Get the most recent save (for quick continue)
 * @returns {Object|null} Most recent save data or null
 */
export function getMostRecentSave() {
  const slots = getSaveSlots();
  const filledSlots = slots.filter(slot => !slot.isEmpty && slot.savedAt);

  if (filledSlots.length === 0) return null;

  // Sort by date descending
  filledSlots.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

  return loadFromSlot(filledSlots[0].slotId);
}

/**
 * Get info about the most recent save (without loading full data)
 * @returns {Object|null} Most recent save info or null
 */
export function getMostRecentSaveInfo() {
  const slots = getSaveSlots();
  const filledSlots = slots.filter(slot => !slot.isEmpty && slot.savedAt);

  if (filledSlots.length === 0) return null;

  // Sort by date descending
  filledSlots.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

  return filledSlots[0];
}

/**
 * Format date for display
 * @param {string} isoDate - ISO date string
 * @returns {string} Formatted date string
 */
export function formatSaveDate(isoDate) {
  if (!isoDate) return 'Unbekannt';

  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Gerade eben';
  if (diffMins < 60) return `Vor ${diffMins} Min.`;
  if (diffHours < 24) return `Vor ${diffHours} Std.`;
  if (diffDays < 7) return `Vor ${diffDays} Tagen`;

  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default {
  getSaveSlots,
  saveToSlot,
  loadFromSlot,
  deleteSlot,
  hasAnySaves,
  getMostRecentSave,
  getMostRecentSaveInfo,
  formatSaveDate,
  MAX_SLOTS,
};
