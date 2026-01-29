from flask import Flask, request, jsonify
from flask_cors import CORS
import os

from prompts.prompt_loader import load_characters, load_story_data
from storyState import StoryState
from prompts.story_generator import StoryGenerator


app = Flask(__name__)
CORS(app)  

current_characters = []
current_story_state = None
current_story_data = {}

def init_game():
    """Lädt alles neu (wichtig nach Generierung)"""
    global current_characters, current_story_state, current_story_data
    
    current_story_data = load_story_data()
    character_objs = load_characters() 
    
    if isinstance(character_objs, dict):
        current_characters = list(character_objs.values())
    else:
        current_characters = character_objs

    current_story_state = StoryState()
    current_story_state.register_characters(current_characters)
    print("Spiel initialisiert!")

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
        "setting": current_story_data.get("meta", {}).get("setting", "")
    })

@app.route('/api/characters', methods=['GET'])
def get_characters():
    """Gibt die Liste der Verdächtigen an React."""
    return jsonify([char.to_dict() for char in current_characters])

@app.route('/api/chat', methods=['POST'])
def chat_with_character():
    """
    React sends: { "character_id": "char_1", "message": "Wo warst du?" }
    Python responds: { "response": "Ich war in der Küche." }
    """
    data = request.json
    char_id = data.get("character_id")
    user_msg = data.get("message")

    target_char = next((c for c in current_characters if c.id == char_id), None)
    
    if not target_char:
        return jsonify({"error": "Charakter nicht gefunden"}), 404

    ai_response = target_char.respond_to(user_msg, current_story_state)
    
    return jsonify({
        "character": target_char.name,
        "response": ai_response
    })

@app.route('/api/generate', methods=['POST'])
def generate_new_story():
    """React kann per Knopfdruck eine neue Story bauen."""
    try:
        gen = StoryGenerator(story_path="prompts", char_path="prompts/characters")
        success = gen.generate_story()
        
        if success:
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

    suspect = next((c for c in current_characters if c.id == suspect_id), None)
    
    if not suspect:
        return jsonify({"correct": False, "message": "Verdächtiger nicht gefunden."})

    real_killer_name = current_story_state.solution_killer.lower()
    suspect_name = suspect.name.lower()
    
    is_correct = suspect_name in real_killer_name or real_killer_name in suspect_name
    return jsonify({
        "correct": is_correct,
        "killer_name": current_story_state.solution_killer,
        "message": "Glückwunsch! Du hast den Fall gelöst." if is_correct else "Das war leider falsch. Der Mörder entkommt!"
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)