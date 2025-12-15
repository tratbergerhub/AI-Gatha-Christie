from typing import Dict, List, Set


class DeductionEngine:

    def __init__(self, suspects: List[str]):
        self.suspects: Set[str] = set(suspects)
        self.excluded: Set[str] = set()
        self.possible: Set[str] = set(suspects)
        self.deductions: List[str] = []

    def apply_clue(self, clue: str):
        """
        Verarbeitet EINEN Hinweis und zieht daraus logische Schlüsse.
        """
        clue_lower = clue.lower()

        # Beispiel-Regel: Tatwaffe bekannt → jemand hatte keinen Zugang
        if "tatwaffe war" in clue_lower:
            if "kerzenhalter" in clue_lower:
                self._exclude_if_not_near_weapon("Kerzenhalter")

        # Zeitliche Hinweise
        if "zwischen" in clue_lower and "–" in clue_lower:
            self.deductions.append(
                "Täter muss zur genannten Zeit Zugang zum Tatort gehabt haben."
            )

    def exclude_suspect(self, name: str, reason: str):
        if name in self.possible:
            self.possible.remove(name)
            self.excluded.add(name)
            self.deductions.append(f"{name} ausgeschlossen: {reason}")

    def _exclude_if_not_near_weapon(self, weapon: str):
        """
        Platzhalter-Regel: erweiterbar.
        """
        # aktuell nur demonstrativ – echte Regeln kommen später
        pass

    def summary(self) -> str:
        text = "Deduktionen:\n"
        if not self.deductions:
            return "Keine neuen Schlussfolgerungen."

        for d in self.deductions:
            text += f" - {d}\n"

        text += "\nMögliche Täter:\n"
        for s in self.possible:
            text += f" - {s}\n"

        return text
