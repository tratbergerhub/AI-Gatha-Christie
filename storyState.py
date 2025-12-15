from clues import detect_clues
from deduction_engine import DeductionEngine


class StoryState:
    def __init__(self):
        self.location = "Wohnzimmer"
        self.locations = ["Arbeitszimmer", "Keller", "Garten", "Schlafzimmer", "Gewächshaus"]
        self.clues_found = []
        self.cast = []
        self.initial_clues = []
        self.memory = []  # globale Fakten
        self.solution_killer = None
        self.solution_weapon = None
        self.deduction_engine = None


    def register_characters(self, characters: dict):
        self.cast = [f"{char.name} ({char.role})" for char in characters.values()]
        # suspect_names = [char.name for char in characters.values()]
        # self.deduction_engine = DeductionEngine(suspect_names)
        for char in characters.values():
            if getattr(char, "is_murderer", False): # Assuming you add this attribute
                self.solution_killer = char.name.lower()
                self.solution_weapon = getattr(char, "murder_weapon", "").lower()

    def auto_add_clues(self, player_input):
        new_clues = detect_clues(player_input)
        for clue in new_clues:
            if clue not in self.clues_found:
                self.clues_found.append(clue)
                if self.deduction_engine:
                    self.deduction_engine.apply_clue(clue)

    def get_summary(self):
        summary = f"Aktuelle Szene: {self.location}\n"

        if self.clues_found:
            summary += "Gefundene Hinweise:\n"
            for c in self.clues_found:
                summary += f" - {c}\n"
        else:
            summary += "Keine Hinweise gefunden.\n"

        if self.deduction_engine:
            summary += "\n"
            summary += self.deduction_engine.summary()

        return summary
