from clues import detect_clues

class DialogLog:
    """
    Speichert alle Spieler-Charakter-Interaktionen.
    Extrahiert automatisch Hinweise (Clues) und Keywords.
    Füttert StoryState und Character-Memory.
    """
    def __init__(self):
        self.entries = []  # List of dicts: {"player": str, "character": str, "response": str, "clues": []}

    def record_interaction(self, player_input: str, character_name: str, response: str, story_state, character):
        # --- Hinweise erkennen ---
        clues_found = detect_clues(player_input)
        for clue in clues_found:
            story_state.add_clue(clue)
            character.memory.append(f"Noticed clue: {clue}")
        
        # --- Memory Update ---
        character.memory.append(f"Player asked: {player_input} -> {response[:150]}")
        for fact in story_state.memory:
            if fact not in character.memory:
                character.memory.append(fact)

        # --- Log speichern ---
        entry = {
            "player": player_input,
            "character": character_name,
            "response": response,
            "clues": clues_found
        }
        self.entries.append(entry)

    def get_log_summary(self):
        summary = "=== Dialog Log ===\n"
        for i, e in enumerate(self.entries, start=1):
            summary += f"{i}. {e['character']} <- {e['player']}\n   Response: {e['response'][:100]}...\n"
            if e['clues']:
                summary += f"   Clues: {', '.join(e['clues'])}\n"
        return summary
