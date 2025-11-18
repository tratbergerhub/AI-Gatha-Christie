import json
from llm_connector import query_llm

STORY_GEN_PROMPT = """
Erzeuge EINEN neuen Murder-Mystery-Fall mit GENAU dieser JSON-Struktur:

{
 "setting": "...",
 "victim": "...",
 "weapon": "...",
 "solution": {
    "killer": "...",
    "location": "...",
    "weapon": "..."
 },
 "locations": ["...", "..."],
 "suspects": [
    {
        "name": "...",
        "role": "...",
        "prompt": "Kompletter LLM-Systemprompt für diese Figur."
    },
    { ... },
    { ... }
 ]
}

Regeln:
- 3 Verdächtige.
- Alle müssen im selben Setting spielen.
- Die Lösung muss konsistent sein.
- Keine Meta-Kommentare.
- Prompt muss für direkte Nutzung in Character.background geeignet sein.
"""

class StoryGenerator:

    @staticmethod
    def generate():
        raw = query_llm(STORY_GEN_PROMPT, max_tokens=1800)
        try:
            story = json.loads(raw)
        except:
            raise ValueError("StoryGenerator: LLM hat kein valides JSON geliefert.")
        return story
