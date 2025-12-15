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


    def register_characters(self, characters):
            # 1. Adapter: Egal ob Dict oder Liste, wir machen eine Liste draus
            if isinstance(characters, dict):
                char_list = list(characters.values())
            elif isinstance(characters, list):
                char_list = characters
            else:
                char_list = []

            # 2. Cast-Liste für das LLM erstellen
            self.cast = [f"{char.name} ({char.role})" for char in char_list]

            # 3. Mörder identifizieren (DAS IST DEIN CODE, ABER ANGEPASST)
            # WICHTIG: Wir loopen hier über 'char_list', NICHT über 'characters.values()'
            for char in char_list:
                if getattr(char, "is_murderer", False):
                    self.solution_killer = char.name.lower()
                    self.solution_weapon = getattr(char, "murder_weapon", "unbekannt").lower()
                    print(f"[StoryState] Mörder registriert: {self.solution_killer}")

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
