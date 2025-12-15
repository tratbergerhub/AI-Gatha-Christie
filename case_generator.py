import random
from case_blueprint import CaseBlueprint, SuspectBlueprint

class CaseGenerator:
    """
    Erzeugt einen vollständigen, lösbaren Murder-Mystery-Fall
    OHNE LLM, vollständig zufällig, inkl. dynamischem Titel.
    """

    WEAPONS = [
        "Kerzenhalter",
        "Brieföffner",
        "Schürhaken",
        "Dolch",
        "Pistole"
    ]

    LOCATIONS = [
        "Arbeitszimmer",
        "Salon",
        "Bibliothek",
        "Keller",
        "Garten"
    ]

    SUSPECT_NAMES = [
        "James Whitmore",
        "Albert Greaves",
        "Lady Eleanor Ashford",
        "Mary Talbot",
        "Charles Devon",
        "Lady Catherine Moore"
    ]

    SUSPECT_ROLES = {
        "James Whitmore": "Butler",
        "Albert Greaves": "Gärtner",
        "Lady Eleanor Ashford": "Ehefrau",
        "Mary Talbot": "Haushälterin",
        "Charles Devon": "Freund der Familie",
        "Lady Catherine Moore": "Verwandte"
    }

    MOTIVES = [
        "Verlust von Anstellung und Ehre",
        "Erpressung und Angst",
        "Eifersucht und Enterbung",
        "Finanzielle Not",
        "Geheimnisse bewahren",
        "Rache"
    ]

    TIME_WINDOWS = [
        "22:30–22:45",
        "22:45–23:00",
        "23:00–23:15",
        "23:15–23:30"
    ]

    def __init__(self, seed=None):
        self.random = random.Random(seed)

    def generate(self) -> CaseBlueprint:
        # Dynamischer Titel
        adjectives = ["Letzte", "Geheime", "Mysteriöse", "Blutige", "Vergessene", "Dunkle"]
        nouns = ["Abend", "Nacht", "Stunde", "Affäre", "Intrige", "Tat"]
        title = f"{self.random.choice(adjectives)} {self.random.choice(nouns)}"

        # Setting, Opfer, Zeit, Ort, Waffe
        setting = f"Herrenhaus, Dezember 1932"
        victim = self.random.choice(["Lord Reginald Ashford", "Lady Catherine Moore", "Charles Devon"])
        time_of_death = self.random.choice(self.TIME_WINDOWS)
        location = self.random.choice(self.LOCATIONS)
        weapon = self.random.choice(self.WEAPONS)

        # Drei zufällige Verdächtige auswählen
        suspects_selected = self.random.sample(self.SUSPECT_NAMES, 3)
        killer_name = self.random.choice(suspects_selected)

        suspect_data = []
        for name in suspects_selected:
            is_killer = name == killer_name
            suspect_data.append(
                SuspectBlueprint(
                    name=name,
                    role=self.SUSPECT_ROLES[name],
                    truths=self._truths_for(name, is_killer, location),
                    lies=self._lies_for(name, is_killer, location),
                    secrets=self._secrets_for(name, is_killer),
                    motive=self.random.choice(self.MOTIVES)
                )
            )

        # Hinweise generieren
        clues = [
            f"Verdächtiger Fußabdruck",
            f"Verdächtiger Lippenstiftfleck",
            f"Zersplitterte Glaskaraffe",
            f"Blutiges {weapon} (Ablenkung)",
            f"Ungeöffneter Brief",
            f"Fehlender {weapon}",
            f"Verkohlte Briefreste im Kamin",
            f"Zerbrochene Uhr"
        ]
        self.random.shuffle(clues)
        clues = clues[:4]  # 4 Hinweise pro Fall

        return CaseBlueprint(
            title=title,
            setting=setting,
            victim=victim,
            time_of_death=time_of_death,
            location=location,
            weapon=weapon,
            killer=killer_name,
            suspects=suspect_data,
            clues=clues
        )

    # ---------- private helper methods ----------
    def _truths_for(self, name, is_killer, location):
        if is_killer:
            return [
                f"War zur Tatzeit im {location}",
                "Der Streit eskalierte",
                "Hat die Tatwaffe entfernt"
            ]
        else:
            return [
                "War im Haus anwesend",
                "Hat ungewöhnliche Geräusche gehört"
            ]

    def _lies_for(self, name, is_killer, location):
        if is_killer:
            return [
                f"Behauptet, nicht im {location} gewesen zu sein",
                "Verschweigt den Streit"
            ]
        else:
            return [
                "Spielte seine Nähe zur Tatzeit herunter"
            ]

    def _secrets_for(self, name, is_killer):
        if is_killer:
            return ["Ist der Mörder"]
        else:
            return ["Hat persönliche Motive, die nichts mit dem Mord zu tun haben"]
