import os
import json
from character import Character
CHARACTERS_DIR = os.path.join(os.path.dirname(__file__), "characters")

def load_characters():
    characters = {}

    for i, filename in enumerate(os.listdir(CHARACTERS_DIR)):
        if filename.endswith(".json"):  # ← look for JSON files!
            path = os.path.join(CHARACTERS_DIR, filename)

            with open(path, "r", encoding="utf8") as f:
                character_data = json.load(f)

            char = Character(character_data)
            characters[i + 1] = char

    return characters


BASE_DIR = os.path.dirname(__file__) # Das ist der Ordner "prompts"

def load_story_data():
    """
    Lädt die story.json aus dem prompts-Ordner.
    """
    # Da dieses Skript schon im "prompts" Ordner liegt, ist der Pfad einfach:
    path = os.path.join(BASE_DIR, "story.json")
    
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data
    except FileNotFoundError:
        print(f"FEHLER: Die Datei {path} wurde nicht gefunden.")
        return None
    except json.JSONDecodeError:
        print(f"FEHLER: Die Datei {path} ist kein gültiges JSON.")
        return None
