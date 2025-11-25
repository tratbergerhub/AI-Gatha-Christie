import os

CHARACTERS_DIR = os.path.join(os.path.dirname(__file__), "characters")

def load_character_prompts():
    characters = {}

    for filename in os.listdir(CHARACTERS_DIR):
        if filename.endswith(".py") and not filename.startswith("__"):
            path = os.path.join(CHARACTERS_DIR, filename)
            name = filename[:-3]

            # Datei wie ein simples Config-File laden
            ns = {}
            with open(path, "r", encoding="utf8") as f:
                exec(f.read(), ns)

            # Variablen suchen
            prompt = next((ns[v] for v in ns if v.endswith("_PROMPT")), None)
            role   = next((ns[v] for v in ns if v.endswith("_ROLE")), None)

            characters[name.replace("_"," ").title()] = {
                "prompt": prompt,
                "role": role
            }

    return characters
