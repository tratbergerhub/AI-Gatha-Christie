// API Service for communicating with Flask backend

const API_BASE = process.env.REACT_APP_API_BASE || '';

export const api = {
  // Send a chat message to a character
  async sendMessage(characterId, message) {
    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          character: characterId,
          message: message,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Netzwerkfehler');
      }

      return await response.json();
    } catch (error) {
      console.error('[API ERROR]', error);
      throw error;
    }
  },

  // Get current game state
  async getState() {
    try {
      const response = await fetch(`${API_BASE}/api/state`);

      if (!response.ok) {
        throw new Error('Fehler beim Laden des Spielstands');
      }

      return await response.json();
    } catch (error) {
      console.error('[API ERROR]', error);
      throw error;
    }
  },

  // Reset game state
  async reset() {
    try {
      const response = await fetch(`${API_BASE}/api/reset`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Fehler beim Zurücksetzen');
      }

      return await response.json();
    } catch (error) {
      console.error('[API ERROR]', error);
      throw error;
    }
  },
};
