from clues import detect_clues

class StoryState:
    def __init__(self):
        self.location = "Wohnzimmer"
        self.locations = ["Arbeitszimmer", "Keller", "Garten", "Schlafzimmer", "Gewächshaus"]
        self.clues_found = []
        self.cast = []
        self.initial_clues = [
        ]
        self.memory = []  # globale Fakten
        self.solution_killer = None
        self.solution_weapon = None

    def register_characters(self, characters: dict):
        self.cast = [f"{char.name} ({char.role})" for char in characters.values()]
        for char in characters.values():
            if getattr(char, "is_murderer", False): # Assuming you add this attribute
                self.solution_killer = char.name.lower()
                self.solution_weapon = getattr(char, "murder_weapon", "").lower()

    def auto_add_clues(self, player_input):
        from clues import detect_clues
        new_clues = detect_clues(player_input)
        for clue in new_clues:
            if clue not in self.clues_found:
                self.clues_found.append(clue)

    def get_summary(self):
        summary = f"Aktuelle Szene: {self.location}\n"
        summary += "Gefundene Hinweise:\n" if self.clues_found else "Keine Hinweise gefunden.\n"
        for c in self.clues_found:
            summary += f" - {c}\n"
        return summary
