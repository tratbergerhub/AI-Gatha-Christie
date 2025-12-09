import random
from clues import detect_clues, CLUE_KEYWORDS
from llm_connector import query_llm

class Character:
    def __init__(self, name, role, background):
        self.name = name
        self.role = role
        self.background = background
        self.chat_history = []
        self.memory_log = []  # Persönliche Memory-Facts als Vollsätze

    def respond_to(self, player_input, story_state):
        player_input = player_input.strip()

        # Hinweise erkennen
        story_state.auto_add_clues(player_input)

        # Wiederholungen vermeiden
        if any(player_input.lower() in h[0].lower() for h in self.chat_history):
            return "Wir haben dieses Thema bereits besprochen, Sir/Madam."

        # Bekannte Entitäten
        known_people = [c.split(" ")[0] for c in story_state.cast]
        known_locations = story_state.locations
        known_clues = story_state.initial_clues + story_state.clues_found

        # Priorisierte Clues für LLM-Kontext
        mentions = []
        for key, clue in CLUE_KEYWORDS.items():
            if key.lower() in player_input.lower() and clue not in story_state.clues_found:
                mentions.append(clue)

        # Memory-Facts in den Prompt einfügen
        if self.memory_log:
            memory_section = "\nMemory Facts bisher:\n" + "\n".join(f" - {m}" for m in self.memory_log)
        else:
            memory_section = "\nMemory Facts bisher:\n - keine"

        # LLM-Prompt bauen
        prompt_parts = [
            self.background,
            f"\nHinweise bisher: {', '.join(story_state.clues_found) if story_state.clues_found else 'keine'}",
            f"\nBekannte Orte: {', '.join(known_locations)}",
            f"\nBekannte Personen: {', '.join(known_people)}",
            memory_section,
            f"\nSpielerfrage: {player_input}",
            "\nAntwort in 2-4 Sätzen, nur auf die Frage bezogen. Wenn unsicher, höflich ausweichen."
        ]
        prompt = "\n".join(prompt_parts)

        # LLM abfragen mit Fallback
        try:
            llm_response = query_llm(prompt, max_tokens=250)
            if not llm_response or llm_response.strip() == "":
                raise Exception("Leere LLM-Antwort")
        except Exception as e:
            # Lokaler Fallback
            llm_response = self.local_fallback_response(player_input, mentions, known_people, known_locations)

        # Chat-Historie speichern
        self.chat_history.append((player_input, llm_response))

        # Memory-Log aktualisieren: semantische Vollsätze
        self.extract_memory_facts(llm_response, story_state)

        return llm_response

    def extract_memory_facts(self, llm_response, story_state):
        """
        Extrahiert aus dem LLM-Text neue Fakten als natürliche Sätze und speichert sie.
        Erkennt Orte, Personen und Hinweise.
        """
        sentences = [s.strip() for s in llm_response.split(".") if s.strip()]
        for sentence in sentences:
            added = False
            # Clues erkennen
            for clue in CLUE_KEYWORDS.values():
                if clue.lower() in sentence.lower() and sentence not in self.memory_log:
                    self.memory_log.append(sentence)
                    added = True
                    break
            # Bekannte Personen erkennen
            if not added:
                for person in [c.split(" ")[0] for c in story_state.cast]:
                    if person.lower() in sentence.lower() and sentence not in self.memory_log:
                        self.memory_log.append(sentence)
                        break
            # Bekannte Orte erkennen
            if not added:
                for loc in story_state.locations:
                    if loc.lower() in sentence.lower() and sentence not in self.memory_log:
                        self.memory_log.append(sentence)
                        break

    def local_fallback_response(self, player_input, mentions, known_people, known_locations):
        """
        Einfache lokale Antwort, falls LLM nicht erreichbar.
        """
        if mentions:
            answer_core = ", ".join(mentions)
            templates = [
                f"Ich kann Ihnen darüber Auskunft geben, Sir/Madam: {{}}.",
                f"Soweit ich informiert bin: {{}}.",
                f"Darüber kann ich nicht viel sagen, aber wohl: {{}}.",
                f"Hm, darüber möchte ich mich lieber nicht zu sehr äußern: {{}}."
            ]
            return random.choice(templates).format(answer_core)
        else:
            defenses = [
                "Das ist mir leider nicht bekannt, Sir/Madam.",
                "Dazu kann ich mich nicht äußern, Sir/Madam.",
                "Das kann ich nicht mit Gewissheit sagen, Sir/Madam."
            ]
            return random.choice(defenses)
