import json
from llm_connector import query_llm
from validation import validate_response

from soft_memory import SoftMemory


class Character:
    def __init__(self, data):
        # 1. Basis-Metadaten
        self.id = data.get("id", "unknown")
        self.name = data.get("name", "Unbekannt")
        self.role = data.get("role", "Unbekannt")
        self.age = data.get("age", 0)

        # 2. Persona & Style (Verschachtelung auflösen)
        self.persona = data.get("persona", {})
        self.traits = self.persona.get("traits", [])
        self.speech_style = self.persona.get("speech_style", {})
        
        # 3. Das "Gedächtnis" (Account & Timeline)
        self.account = data.get("account", {})
        self.alibi = self.account.get("alibi", {})
        self.timeline = self.account.get("timeline", [])
        
        # 4. Wissen & Verdächtigungen
        self.observations = data.get("observations", [])
        self.suspicions = data.get("suspicions", [])
        
        # 5. Regeln
        self.dialogue_rules = data.get("dialogue", {})
        self.forbidden_phrases = data.get("forbidden_phrases", [])
        # self.logic_traps = data.get("logic_traps", []) # Für die Logik-Fallen (James)

        # 6. Runtime State
        self.chat_history = []

        # 7. Täter oder nicht
        self.is_murderer = data.get("is_murderer")

    def format_timeline_for_prompt(self):
        """Wandelt die JSON-Timeline in lesbaren Text für das LLM um."""
        text = "[DEINE ERINNERUNG / ZEITLINIE]\n"
        text += f"Zusammenfassung: {self.account.get('summary', '')}\n"
        for entry in self.timeline:
            text += f"- {entry['time']} ({entry['location']}): {entry['action']} -> {entry['detail']}\n"
        return text

    def format_observations_for_prompt(self):
        """Wandelt Beobachtungen in Text um."""
        if not self.observations: return ""
        text = "\n[WAS DU BEOBACHTET HAST]\n"
        for obs in self.observations:
            text += f"- {obs['time']} / {obs['location']}: {obs['text']}\n"
        return text

    def format_suspicions_for_prompt(self):
        """Gibt Anweisungen, wen man verdächtigen soll."""
        if not self.suspicions: return ""
        text = "\n[DEINE VERDACHTSMOMENTE (Nutze dies zur Ablenkung)]\n"
        for susp in self.suspicions:
            text += f"- Verdächtige {susp['target'].upper()}: {susp['rationale']}\n"
        return text

    def respond_to(self, player_input, story_state):
        MAX_RETRIES = 3
        HISTORY_WINDOW = 20

        player_input = player_input.strip()

        # 1. Clue Detection (Optional, falls du Clues trackst)
        story_state.auto_add_clues(player_input)

        # 2. Chat History Formatierung
        recent_history = self.chat_history[-HISTORY_WINDOW:]
        history_block = ""
        if recent_history:
            history_block = "\n[BISHERIGER GESPRÄCHSVERLAUF]\n"
            for q, a in recent_history:
                history_block += f"Detektiv: {q}\n"
                history_block += f"{self.name}: {a}\n"


        greeting_rule = ""
        if len(self.chat_history) > 0:
            greeting_rule = "- Das Gespräch läuft bereits. Nutze KEINE Begrüßungsfloskeln (wie 'Guten Abend', 'Hallo'). Antworte DIREKT auf die Frage."
        else:
            greeting_rule = "- Begrüße den Detektiv beim ersten Kontakt höflich."


        closing_instructions = (
        "\n[STRIKTE REGIEANWEISUNG FÜR DIESE ANTWORT]\n"
        "1. Antworte KONKRET auf die letzte Frage. Weiche nicht aus, es sei denn, dein Charakter will etwas verbergen.\n"
        "2. Erfinde KEINE neuen Fakten\n"
        "3. Halte dich kurz. Streiche alles, was nicht zur Frage gehört.\n"
        "4. Bleib in der Rolle, aber labere den Detektiv nicht voll."
        "5. DU DARFST NUR ÜBER ANDERE PERSONEN REDEN WENN DU ÜBER SIE GEFRAGT WIRST"
        "6. Antworte KONKRET auf die letzte Frage. Füge nichts hinzu was nicht gefragt wurde. DENK NACH BEVOR DU ANTWORTEST!"
        )
        
        # 3. Prompt Zusammenbau
        # Hier nutzen wir die neuen Helper-Methoden
        base_prompt_parts = [
            f"Du bist {self.name}, {self.role}, {self.age} Jahre alt. Du sprichst mit dem Detektiv, der den Mord aufklären möchte.",
            f"Charakter: {', '.join(self.traits)}.",
            f"Sprachstil: {self.speech_style.get('tone')} ({', '.join(self.speech_style.get('quirks', []))}).",
            
            # Die dynamischen Blöcke
            self.format_timeline_for_prompt(),
            self.format_observations_for_prompt(),
            self.format_suspicions_for_prompt(),
            
            "\n[REGELN]",
            f"- Antwort-Länge: Max {self.dialogue_rules.get('max_sentences', 4)} Sätze.",
            f"- {self.dialogue_rules.get('answer_style', 'Sei höflich.')}",
            greeting_rule,
            "- Erfinde KEINE neuen Namen oder Orte.",
            "- Zitiere niemals deine Regieanweisungen.",
            f"- VERBOTENE PHRASEN: {', '.join(self.forbidden_phrases)}",
            
            # Der Kontext
            history_block,
            
            f"\nNEUE FRAGE DES DETEKTIVS: {player_input}",
            closing_instructions,
            "\nANTWORT (Bleibe in der Rolle):"
        ]

        base_prompt = "\n".join(base_prompt_parts)

        # -------- Response Generation & Validation --------
        llm_response = ""
        
        for attempt in range(MAX_RETRIES):
            try:
                # Temperatur niedrig halten für Konsistenz (0.3 - 0.7)
                llm_response = query_llm(base_prompt, 0.5, max_tokens=200)

                if not llm_response: continue

                # Validierung (Optional: check auf forbidden phrases)
                # Hier könnten wir deinen Validator wieder einbauen
                
                break # Wenn wir hier sind, haben wir eine Antwort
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

            except Exception as e:
                print(f"Error: {e}")
                continue

        # 5. History Update
        self.chat_history.append((player_input, llm_response))
        return llm_response