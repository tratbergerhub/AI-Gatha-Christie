from flask import Flask, request, jsonify
from flask_cors import CORS
import os

# Importiere deine Module
from prompts.prompt_loader import load_characters, load_story_data
from storyState import StoryState
from prompts.story_generator import StoryGenerator


app = Flask(__name__)
CORS(app)  # Erlaubt React (Port 3000), auf Python (Port 5000) zuzugreifen

# -- GLOBALE VARIABLEN (Der Zustand des Spiels) --
# In einer echten App würde man eine Datenbank nutzen, für hier reicht der Speicher.
current_characters = []
current_story_state = None
current_story_data = {}

def init_game():
    """Lädt alles neu (wichtig nach Generierung)"""
    global current_characters, current_story_state, current_story_data
    
    current_story_data = load_story_data()
    character_objs = load_characters() # Gibt eine Liste oder Dict zurück
    
    # Falls load_characters ein Dict zurückgibt, wandle es in Liste um
    if isinstance(character_objs, dict):
        current_characters = list(character_objs.values())
    else:
        current_characters = character_objs

    current_story_state = StoryState()
    current_story_state.register_characters(current_characters)
    print("Spiel initialisiert!")

# Beim Start einmal laden
init_game()

# --- ENDPUNKTE FÜR REACT ---

@app.route('/api/story', methods=['GET'])
def get_story_intro():
    """Gibt Titel, Intro und Hard Facts an React."""
    if not current_story_data:
        return jsonify({"error": "Keine Story geladen"}), 500

    return jsonify({
        "title": current_story_data.get("meta", {}).get("title", ""),
        "intro": current_story_data.get("presentation", {}).get("intro_text", ""),
        "setting": current_story_data.get("meta", {}).get("setting", ""),
        "setting_year": current_story_data.get("meta", {}).get("setting_year", "1930er")
    })

@app.route('/api/characters', methods=['GET'])
def get_characters():
    """Gibt die Liste der Verdächtigen an React."""
    # Wir nutzen die to_dict() Methode von Schritt 1
    return jsonify([char.to_dict() for char in current_characters])

@app.route('/api/chat', methods=['POST'])
def chat_with_character():
    """
    React sendet: { "character_id": "char_1", "message": "Wo warst du?" }
    Python antwortet: { "response": "Ich war in der Küche." }
    """
    data = request.json
    char_id = data.get("character_id")
    user_msg = data.get("message")

    # Finde den richtigen Charakter
    target_char = next((c for c in current_characters if c.id == char_id), None)
    
    if not target_char:
        return jsonify({"error": "Charakter nicht gefunden"}), 404

    # Generiere Antwort mit deinem bestehenden Code
    # respond_to ruft ja das LLM auf
    ai_response = target_char.respond_to(user_msg, current_story_state)
    
    return jsonify({
        "character": target_char.name,
        "response": ai_response
    })

@app.route('/api/generate', methods=['POST'])
def generate_new_story():
    """React kann per Knopfdruck eine neue Story bauen."""
    try:
        # Initialisiere deinen Generator
        gen = StoryGenerator(story_path="prompts", char_path="prompts/characters")
        success = gen.generate_story()
        
        if success:
            # WICHTIG: Alles neu in den Speicher laden!
            init_game()
            return jsonify({"status": "success", "message": "Neue Story erstellt!"})
        else:
            return jsonify({"status": "error", "message": "Generierung fehlgeschlagen"}), 500
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    
    
@app.route('/api/solve', methods=['POST'])
def solve_case():
    """
    Frontend sendet: { "suspect_id": "char_2" }
    Backend prüft: Ist das der Mörder?
    """
    data = request.json
    suspect_id = data.get("suspect_id")

    if not current_story_state:
        return jsonify({"error": "Kein Spiel aktiv"}), 400

    # Wir suchen das Charakter-Objekt anhand der ID
    suspect = next((c for c in current_characters if c.id == suspect_id), None)
    
    if not suspect:
        return jsonify({"correct": False, "message": "Verdächtiger nicht gefunden."})

    # Wir prüfen gegen die im StoryState gespeicherte Lösung
    # (Achte darauf, dass du register_characters in storyState.py wie vorhin besprochen gefixt hast!)
    real_killer_name = current_story_state.solution_killer.lower()
    suspect_name = suspect.name.lower()
    
    # Simpler Namensvergleich (oder ID Vergleich, wenn du is_murderer gespeichert hast)
    # Da wir in storyState den Namen speichern:
    is_correct = suspect_name in real_killer_name or real_killer_name in suspect_name
    
    # Alternativ: Wenn dein Character-Objekt ein .is_murderer Attribut hat (durch den Prompt):
    # is_correct = getattr(suspect, "is_murderer", False)

    return jsonify({
        "correct": is_correct,
        "killer_name": current_story_state.solution_killer,
        "message": "Glückwunsch! Du hast den Fall gelöst." if is_correct else "Das war leider falsch. Der Mörder entkommt!"
    })

if __name__ == '__main__':
    # Startet den Server auf Port 5000
    app.run(debug=True, port=5000)