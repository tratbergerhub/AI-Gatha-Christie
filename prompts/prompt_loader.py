import os
import importlib.util

CHARACTERS_DIR = os.path.join(os.path.dirname(__file__), "characters")

def load_character_prompts():
    """
    Lädt automatisch alle Prompt-Dateien aus prompts/characters/
    und gibt ein Dict zurück: { 'Name': Prompt }
    """
    prompts = {}

    for filename in os.listdir(CHARACTERS_DIR):
        if filename.endswith(".py") and not filename.startswith("__"):
            path = os.path.join(CHARACTERS_DIR, filename)
            name = filename[:-3]  # dateiname ohne .py

            spec = importlib.util.spec_from_file_location(name, path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)

            # Variable finden, die auf *_PROMPT endet
            prompt_vars = [v for v in dir(module) if v.endswith("_PROMPT")]
            if prompt_vars:
                prompt_value = getattr(module, prompt_vars[0])
                prompts[name.capitalize()] = prompt_value

    return prompts
