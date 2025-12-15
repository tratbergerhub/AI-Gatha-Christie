// API Service for communicating with Flask backend

// WICHTIG: Wenn React auf Port 3000 läuft und Python auf 5000,
// muss hier die volle URL stehen, sonst sucht React im eigenen Ordner.
const API_BASE = "http://localhost:5000";

export const api = {
  // 1. Chat-Funktion (Angepasst an Python)
  async sendMessage(characterId, message) {
    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // ÄNDERUNG: Python erwartet 'character_id', nicht 'character'
          character_id: characterId,
          message: message,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Netzwerkfehler");
      }

      return await response.json();
    } catch (error) {
      console.error("[API ERROR]", error);
      throw error;
    }
  },

  // 2. NEU: Story-Intro laden (Titel, Setting, Hard Facts)
  async getStoryIntro() {
    try {
      // ÄNDERUNG: Neuer Endpunkt in server.py
      const response = await fetch(`${API_BASE}/api/story`);

      if (!response.ok) {
        throw new Error("Fehler beim Laden der Story");
      }

      return await response.json();
    } catch (error) {
      console.error("[API ERROR]", error);
      throw error;
    }
  },

  // 3. NEU: Charaktere laden (Weil sie jetzt generisch sind!)
  async getCharacters() {
    try {
      // ÄNDERUNG: Neuer Endpunkt, um die Liste der Verdächtigen zu holen
      const response = await fetch(`${API_BASE}/api/characters`);

      if (!response.ok) {
        throw new Error("Fehler beim Laden der Charaktere");
      }

      return await response.json();
    } catch (error) {
      console.error("[API ERROR]", error);
      throw error;
    }
  },

  // 4. Reset -> Wurde zu "Neue Story generieren"
  async generateNewStory() {
    try {
      // ÄNDERUNG: Ruft den Generator auf (dauert kurz!)
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Fehler beim Generieren der neuen Story");
      }

      return await response.json();
    } catch (error) {
      console.error("[API ERROR]", error);
      throw error;
    }
  },

  async solveCase(suspectId) {
    try {
      const response = await fetch(`${API_BASE}/api/solve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suspect_id: suspectId }),
      });

      if (!response.ok) throw new Error("Fehler bei der Lösungsüberprüfung");
      return await response.json();
    } catch (error) {
      console.error("[API ERROR]", error);
      throw error;
    }
  },
};
