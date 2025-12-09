from clues import detect_clues

class StoryState:
    def __init__(self):
        self.location = "Salon"
        self.clues_found = []
        self.cast = []
        self.suspicions = {}
        self.locations = ["Salon", "Bibliothek", "Küche", "Gewächshaus", "Garten", "Gästezimmer"]
        self.initial_clues = [
            "Offenes Fenster im Salon",
            "Blutiger Brieföffner",
            "Zerrissener Liebesbrief",
            "Fußspuren im Garten"
        ]
        self.memory = []  # globale Fakten
        self.dialog_log = None  # Optional: DialogLog Instanz

    def register_characters(self, characters: dict):
        self.cast = [f"{char.name} ({char.role})" for char in characters.values()]

    def add_clue(self, clue):
        if clue not in self.clues_found:
            self.clues_found.append(clue)
            self.memory.append(f"Clue found: {clue}")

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

    def auto_add_clues(self, text):
        for clue in detect_clues(text):
            self.add_clue(clue)

    def remember_fact(self, fact: str):
        if fact not in self.memory:
            self.memory.append(fact)

    def log_interaction(self, player_input, character):
        if self.dialog_log:
            response = character.chat_history[-1][1] if character.chat_history else ""
            self.dialog_log.record_interaction(player_input, character.name, response, self, character)

    def get_summary(self):
        summary = f"Aktuelle Szene: {self.location}\n"
        summary += "Gefundene Hinweise:\n" if self.clues_found else "Keine Hinweise gefunden.\n"
        for c in self.clues_found:
            summary += f" - {c}\n"
        if self.suspicions:
            summary += "Verdächtigungen:\n"
            for p, lvl in self.suspicions.items():
                summary += f" - {p}: {lvl}%\n"
        summary += "\nMemory Facts:\n" + ("\n".join(self.memory) if self.memory else " - keine\n")
        if self.dialog_log:
            summary += "\nDialog Log:\n" + f"{len(self.dialog_log.entries)} Einträge\n"
        return summary
