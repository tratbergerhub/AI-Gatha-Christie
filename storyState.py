class StoryState:
    def __init__(self):
        self.location = "Salon"
        self.clues_found = []
        self.suspicions = {}
        self.cast = []  # ← wird später gesetzt
        self.locations = [
            "Salon", "Bibliothek", "Küche", "Gewächshaus", "Garten", "Gästezimmer"
        ]
        self.initial_clues = [
            "Offenes Fenster im Salon",
            "Blutiger Brieföffner",
            "Zerrissener Liebesbrief",
            "Fußspuren im Garten"
        ]

    def register_characters(self, characters: dict):
        self.cast = [f"{char.name} ({char.role})" for char in characters.values()]

    def add_clue(self, clue):
        if clue not in self.clues_found:
            self.clues_found.append(clue)


    def set_suspicion(self, person, level):
        self.suspicions[person] = level


    def get_summary(self):
        summary = f"Aktuelle Szene: {self.location}\n"
        
        if len(self.clues_found) == 0:
            summary += "Keine Hinweise gefunden."
        else:
            summary += "Gefundene Hinweise: \n"
            for c in self.clues_found:
                summary += f" - {c}\n"
        if self.suspicions:
            summary += "Verdächtigungen: \n"
            for p, lvl in self.suspicions.items():
                summary += f" - {p}: {lvl}\n"
        return summary