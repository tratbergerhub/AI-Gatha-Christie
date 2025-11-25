from clues import detect_clues

class StoryState:
    def __init__(self):
        self.location = "Salon"
        self.clues_found = []
        self.suspicions = {}
        self.cast = []
        self.locations = ["Salon", "Bibliothek", "Küche", "Gewächshaus", "Garten", "Gästezimmer"]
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
            self.update_suspicions(clue)

    def set_suspicion(self, person, level):
        self.suspicions[person] = min(100, max(0, level))

    def update_suspicions(self, clue):
        return # for now now suspicions
        if clue == "Blutiger Brieföffner":
            self.set_suspicion("Lady Eleanor", self.suspicions.get("Lady Eleanor", 0) + 40)
        elif clue == "Offenes Fenster im Salon":
            self.set_suspicion("Margaret", self.suspicions.get("Margaret", 0) + 30)
        elif clue == "Zerrissener Liebesbrief":
            self.set_suspicion("Lady Eleanor", self.suspicions.get("Lady Eleanor", 0) + 20)
        elif clue == "Fußspuren im Garten":
            self.set_suspicion("Margaret", self.suspicions.get("Margaret", 0) + 20)
        elif clue in ["Salon", "Küche", "Bibliothek", "Gewächshaus", "Garten", "Gästezimmer"]:
            self.set_suspicion("James", self.suspicions.get("James", 0) + 5)

    def get_summary(self):
        summary = f"Aktuelle Szene: {self.location}\n"
        if not self.clues_found:
            summary += "Keine Hinweise gefunden.\n"
        else:
            summary += "Gefundene Hinweise: \n"
            for c in self.clues_found:
                summary += f" - {c}\n"
        if self.suspicions:
            summary += "Verdächtigungen:\n"
            for p, lvl in self.suspicions.items():
                summary += f" - {p}: {lvl}%\n"
        return summary

    def auto_add_clues(self, text):
        for clue in detect_clues(text):
            self.add_clue(clue)
