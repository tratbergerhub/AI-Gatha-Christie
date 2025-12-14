import random
from clues import detect_clues, CLUE_KEYWORDS
from llm_connector import query_llm
from validation import validate_response
from soft_memory import SoftMemory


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

        # Soft Memory (gesagte Dinge, nicht Wahrheiten)
        self.soft_memory = SoftMemory()

    def respond_to(self, player_input, story_state):
        MAX_RETRIES = 3
        player_input = player_input.strip()

        # Hinweise erkennen
        story_state.auto_add_clues(player_input)

        # Wiederholungen vermeiden (hart)
        if any(player_input.lower() in h[0].lower() for h in self.chat_history):
            return "Wir haben dieses Thema bereits besprochen, Sir/Madam."

        # Bekannte Entitäten
        known_people = [c.split(" ")[0] for c in story_state.cast]
        known_locations = story_state.locations
        known_clues = story_state.initial_clues + story_state.clues_found

        # Priorisierte Clues
        mentions = []
        for key, clue in CLUE_KEYWORDS.items():
            if key.lower() in player_input.lower() and clue not in story_state.clues_found:
                mentions.append(clue)

        # Soft Memory Kontext
        memory_context = self.soft_memory.recall_summary()

        # -------- Prompt Aufbau --------
        base_prompt_parts = [
            f"Du bist {self.name}, {self.role} im Ashford-Anwesen.",
            f"Dein Charakter ist: {', '.join(self.personality)}.",
            f"Dein Sprechstil ist: {self.speech_style.get('tone', 'neutral')}.",
            "Antworte in 2–4 Sätzen, höflich, ruhig und ohne moderne Sprache.",
            "Erfinde keine neuen Fakten, Orte oder Personen.",

            "\n[Bisher Gesagtes – konsistent bleiben]",
            memory_context if memory_context else "- (keine relevanten Erinnerungen)",

            "\n[Verhaltensregeln]",
            f"- Geständnisse sind {'NICHT ' if self.behavior_rules.get('no_confession') else ''}erlaubt.",
            f"- Direkte Anschuldigungen sind {'NICHT ' if self.behavior_rules.get('avoid_direct_accusations') else ''}erlaubt.",
            "- Du bleibst stets bei dem, was du bereits gesagt hast.",

            "\n[Wahrheiten – NICHT preisgeben]",
            *[f"- {t}" for t in self.truths],

            "\n[Lügen oder Auslassungen]",
            *[f"- {l}" for l in self.lies],

            "\n[Geheimnisse]",
            *[f"- {s}" for s in self.secrets],

            f"\nBekannte Orte: {', '.join(known_locations)}",
            f"Bekannte Personen: {', '.join(known_people)}",

            f"\nSpielerfrage: {player_input}",
            "\nAntwort:"
        ]

        base_prompt = "\n".join(base_prompt_parts)

        # -------- Response Generation & Validation --------
        llm_response = ""
        validation = {"valid": False}

        for attempt in range(MAX_RETRIES):
            try:
                llm_response = query_llm(base_prompt, max_tokens=250)

                if not llm_response or not llm_response.strip():
                    continue

                validation = validate_response(
                    llm_response,
                    self,
                    player_input,
                    story_state
                )

                if validation.get("valid", True):
                    break

                # Korrektur-Prompt
                correction_prompt = (
                    "Die folgende Antwort verletzt Charakterregeln:\n"
                    f"{', '.join(validation.get('problems', []))}\n\n"
                    f"UNGÜLTIGE ANTWORT:\n{llm_response}\n\n"
                    "Regeln:\n"
                    "- Keine Geständnisse\n"
                    "- Keine neuen Orte oder Personen\n"
                    "- Keine Geheimnisse verraten\n"
                    "- Bleibe konsistent zu früheren Aussagen\n\n"
                    f"Spielerfrage: {player_input}\n"
                    "Formuliere eine NEUE Antwort in 2–4 Sätzen:\n"
                    "Antwort:"
                )

                llm_response = query_llm(correction_prompt, max_tokens=200)

            except Exception:
                continue

        # -------- Fallback --------
        if not validation.get("valid", True):
            llm_response = self.local_fallback_response(
                player_input,
                mentions,
                known_people,
                known_locations
            )

        # -------- Soft Memory speichern --------
        self.soft_memory.remember(self._extract_memory(llm_response))

        # Chat-Historie speichern
        self.chat_history.append((player_input, llm_response))

        return llm_response

    def _extract_memory(self, response: str) -> str:
        """
        Extrahiert eine merkfähige Kernaussage aus der Antwort.
        Aktuell: erster Satz.
        """
        sentences = response.split(".")
        return sentences[0].strip() if sentences else response.strip()

    def local_fallback_response(self, player_input, mentions, known_people, known_locations):
        if mentions:
            core = ", ".join(mentions)
            templates = [
                f"Darüber kann ich Folgendes sagen, Sir/Madam: {core}.",
                f"Soweit mir bekannt ist: {core}.",
                f"Ich möchte mich nicht festlegen, aber es heißt: {core}.",
                f"Das ist eine heikle Sache – doch man spricht von: {core}."
            ]
            return random.choice(templates)

        defenses = [
            "Dazu kann ich leider nichts sagen, Sir/Madam.",
            "Das entzieht sich meiner Kenntnis.",
            "Darüber habe ich mir keine Gedanken gemacht.",
            "Ich erinnere mich nicht an entsprechende Details."
        ]
        return random.choice(defenses)
