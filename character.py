import random
from clues import detect_clues, CLUE_KEYWORDS
from llm_connector import query_llm
from validation import validate_response
class Character:
    def __init__(self, profile_data):
        self.name = profile_data["name"]
        self.role = profile_data["role"]
        self.age = profile_data.get("age")
        self.personality = profile_data.get("personality", [])
        self.speech_style = profile_data.get("speech_style", {})
        self.truths = profile_data.get("truths", [])
        self.lies = profile_data.get("lies_or_omissions", [])
        self.secrets = profile_data.get("secrets", [])
        self.motive = profile_data.get("motive")
        self.behavior_rules = profile_data.get("behavior_rules", {})
        self.conversation_guidance = profile_data.get("conversation_guidance", {})
        self.chat_history = []
        self.memory_log = []  # Persönliche Memory-Facts als Vollsätze

    def format_internal_memory(self):
        return ["[INTERNES GEDÄCHTNIS - NICHT AUSSPRECHEN]"] + [f"- {t}" for t in self.truths]

    def format_behavior_rules(self):
        rules = ["[VERHALTENSREGELN]"]
        if self.behavior_rules.get("no_confession", False):
            rules.append("- Du gestehst NIEMALS.")
        if self.behavior_rules.get("avoid_direct_accusations", False):
            rules.append("- Du vermeidest direkte Anschuldigungen.")
        if self.behavior_rules.get("does_not_invent_facts", True):
            rules.append("- Du erfindest keine neuen Fakten, Orte oder Personen.")
        rules.append(f"- Stil: {self.behavior_rules.get('style', 'Höflich, knapp, 3–5 Sätze')}")
        return rules

    def respond_to(self, player_input, story_state):
        MAX_RETRIES = 3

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

        

        # Grundstruktur Prompt
        base_prompt_parts = [
            f"Du bist {self.name}, {self.role} im Ashford-Anwesen.",
            f"Dein Verhalten ist: {', '.join(self.personality)}.",
            f"Dein Sprechstil ist: {self.speech_style.get('tone', 'neutral')}.",
            "Sprich in 2–4 Sätzen, antworte nur auf die Frage. Sei höflich und vermeide moderne Sprache.",
            "\n[Verhalten]",
            f"- Geständnisse sind {'nicht ' if self.behavior_rules.get('no_confession') else ''}erlaubt.",
            f"- Direkte Anschuldigungen sind {'nicht ' if self.behavior_rules.get('avoid_direct_accusations') else ''}erlaubt.",
            "- Erfinde keine neuen Fakten oder Personen.",
            "\n[Wahrheiten (nicht preisgeben)]",
            *[f"- {t}" for t in self.truths],
            "\n[Lügen oder Auslassungen]",
            *[f"- {l}" for l in self.lies],
            "\n[Geheimnisse]",
            *[f"- {s}" for s in self.secrets],
            f"\nBekannte Orte: {', '.join(known_locations)}",
            f"\nBekannte Personen: {', '.join(known_people)}",
            f"\nSpielerfrage: {player_input}",
            "\nAntwort:"
        ]
        base_prompt = "\n".join(base_prompt_parts)

        # --- Response Generation & Validation ---
        llm_response = ""
        validation = {"valid": False}

        for attempt in range(MAX_RETRIES):
            try:
                llm_response = query_llm(base_prompt, max_tokens=250)

                if not llm_response or llm_response.strip() == "":
                    continue  # Try again

                validation = validate_response(llm_response, self, player_input, story_state)

                if validation.get("valid", True):
                    break  # Valid response → Done

                # Build correction prompt for retry
                correction_prompt = (
                    f"Die folgende Antwort verstößt gegen Charakterregeln: {', '.join(validation['problems'])}\n"
                    f"ANTWORT (UNGÜLTIG): {llm_response}\n\n"
                    f"Regeln: Keine Geständnisse, keine neuen Orte/Personen, keine Geheimnisse verraten.\n"
                    f"Spielerfrage: {player_input}\n"
                    f"Bitte formuliere eine NEUE Antwort in 2–4 Sätzen, die stilistisch zur Figur passt und keine Regel verletzt.\n"
                    "Antwort:"
                )
                llm_response = query_llm(correction_prompt, max_tokens=200)

            except Exception as e:
                continue  # On error, retry

        # Fallback if still invalid
        if not validation.get("valid", True):
            llm_response = self.local_fallback_response(player_input, mentions, known_people, known_locations)

        # Chat-Historie speichern
        self.chat_history.append((player_input, llm_response))

        return llm_response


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
