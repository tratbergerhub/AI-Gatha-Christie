class SoftMemory:

    def __init__(self, max_entries: int = 10):
        self.max_entries = max_entries
        self.entries = []

    def remember(self, text: str):
        text = text.strip()
        if not text:
            return

        if text in self.entries:
            return

        self.entries.append(text)

        if len(self.entries) > self.max_entries:
            self.entries.pop(0)

    def recall_summary(self) -> str:
        if not self.entries:
            return "keine relevanten Erinnerungen"

        return "; ".join(self.entries[-3:])
