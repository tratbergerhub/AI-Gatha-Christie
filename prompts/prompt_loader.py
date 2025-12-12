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
