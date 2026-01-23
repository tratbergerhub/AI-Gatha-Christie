import json
from llm_connector import query_llm
from validation import validate_response

class Character:
    def __init__(self, data):
        # 1. Basis-Metadaten
        self.id = data.get("id", "unknown")
        self.name = data.get("name", "Unbekannt")
        self.role = data.get("role", "Unbekannt")
        self.age = data.get("age", 0)
        self.is_murderer = data.get("is_murderer", False)

        # 2. Persona & Tiefe
        self.persona = data.get("persona", {})
        self.traits = self.persona.get("traits", [])
        self.speech_style = self.persona.get("speech_style", {})
        # WICHTIG: Das neue Feld für die psychologische Tiefe
        self.inner_motive = self.persona.get("inner_motive", "Keine weiteren Details.")

        # 3. Beziehungen (Detaillierte Texte)
        self.relationships = data.get("relationships", {})

        # 4. Account & Timeline
        self.account = data.get("account", {})
        self.alibi = self.account.get("alibi", {})
        self.timeline = self.account.get("timeline", [])
        
        # 5. Verdächtigungen
        self.suspicions = data.get("suspicions", [])
        
        # 6. Regeln & Constraints
        self.dialogue_rules = data.get("dialogue", {})
        self.negative_constraints = self.dialogue_rules.get("negative_constraints", [])
        self.forbidden_phrases = data.get("forbidden_phrases", [])

        # 7. Runtime State
        self.chat_history = []

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role,
            "description": f"{self.name} ist {self.role}. {self.persona.get('inner_motive', '')[:100]}...",
        }

    def format_relationships_for_prompt(self):
        """Wandelt das Beziehungs-Dict in fließenden Text um."""
        if not self.relationships: return ""
        text = "\n[DEINE MEINUNG ÜBER DIE ANDEREN]\n"
        for target, description in self.relationships.items():
            # Wir nutzen den Key (z.B. 'james_whitmore') als Überschrift
            name_display = target.replace("_", " ").title()
            text += f"- Über {name_display}: {description}\n"
        return text

    def format_timeline_for_prompt(self):
        """
        Wandelt die Timeline um und gibt Instruktionen zu Geheimnissen.
        """
        text = "\n[DEINE ERINNERUNG / ZEITLINIE]\n"
        text += f"Offizielle Aussage (Lüge/Fassade): {self.account.get('summary', '')}\n"
        text += "Was wirklich geschah (Deine subjektive Realität):\n"
        
        for entry in self.timeline:
            text += f"- {entry['time']} ({entry['location']}): {entry['action']} -> {entry['detail']}\n"
            
        text += "\n[WICHTIG ZUR ZEITLINIE]:\n"
        text += "Einträge, die mit '(GEHEIM)' markiert sind, sind deine tiefsten Geheimnisse.\n"
        text += "Du darfst diese Handlungen NIEMALS freiwillig zugeben, es sei denn, du wirst mit Beweisen in die Enge getrieben.\n"
        return text
    
    def format_suspicions_for_prompt(self):
        """
        Formatiert die Verdachtsmomente, damit der Charakter weiß,
        wen er beschuldigen soll und wie.
        """
        if not self.suspicions: return ""
        
        text = "\n[STRATEGIE: WEN DU VERDÄCHTIGST]\n"
        text += "Nutze diese Argumente, um von dir abzulenken, wenn der Detektiv bohrt:\n"
        
        for susp in self.suspicions:
            # Target Name schön machen (z.B. 'james_whitmore' -> 'James Whitmore')
            target_name = susp.get('target', 'Jemand').replace("_", " ").title()
            rationale = susp.get('rationale', '')
            # Hint Lines als Beispiele formatieren
            hint_lines = '" oder "'.join(susp.get('hint_lines', []))
            
            text += f"- BESCHULDIGE {target_name.upper()}:\n"
            text += f"  Grund: {rationale}\n"
            text += f"  Sag so etwas wie: \"{hint_lines}\"\n"
            
        return text

    def respond_to(self, player_input, story_state):
        MAX_RETRIES = 3
        HISTORY_WINDOW = 20
        player_input = player_input.strip()

        # 1. Clue Detection
        story_state.auto_add_clues(player_input)

        # 2. History & Greeting Logic
        recent_history = self.chat_history[-HISTORY_WINDOW:]
        history_block = ""
        if recent_history:
            history_block = "\n[BISHERIGER GESPRÄCHSVERLAUF]\n"
            for q, a in recent_history:
                history_block += f"Detektiv: {q}\n"
                history_block += f"{self.name}: {a}\n"

        greeting_instruction = "- Keine Begrüßungsfloskeln mehr." if self.chat_history else "- Begrüße höflich aber distanziert."
        
        neg_constraints_text = ""
        if self.negative_constraints:
            neg_constraints_text = "\n[VERBOTE / WAS DU VERSCHWEIGEN MUSST]\n" + "\n".join([f"- {c}" for c in self.negative_constraints])

        # 3. Der UNVERÄNDERLICHE Basis-Teil des Prompts (Persona, Bio, Timeline)
        # Wir speichern das separat, damit wir es bei Retries wiederverwenden können.
        system_prompt_parts = [
            f"Du spielst die Rolle von: {self.name}, {self.role}, {self.age} Jahre alt.",
            f"Charakter-Traits: {', '.join(self.traits)}.",
            f"Sprachstil: {self.speech_style.get('tone')}",
            
            "\n[DEINE PSYCHE & TRAUMA]",
            self.inner_motive, 
            
            self.format_relationships_for_prompt(),
            self.format_suspicions_for_prompt(),
            self.format_timeline_for_prompt(),
            
            neg_constraints_text,
            
            "\n[REGIEANWEISUNGEN]",
            f"{self.dialogue_rules.get('max_sentences')}",
            f"- {self.dialogue_rules.get('answer_style')}",
            "- Max 3-4 Sätze.",
            greeting_instruction,
            "- REINE SPRACHE: Beschreibe KEINE Handlungen, Gesten oder Mimik.",
            "- Nutze KEINE Sternchen (*) für Emotes. Gib nur den gesprochenen Text aus.",
            f"- VERBOTENE PHRASEN: {', '.join(self.forbidden_phrases)}",
            
            history_block,
            
            f"\nNEUE FRAGE DES DETEKTIVS: {player_input}",
            "\nANTWORT (Bleib in der Rolle):"
        ]

        # Das ist unser Start-Prompt für Versuch 1
        base_prompt = "\n".join(system_prompt_parts)
        current_prompt = base_prompt
        
        last_response = ""

        # 4. Die Retry-Schleife
        for attempt in range(MAX_RETRIES):
            try:
                # LLM Aufruf
                # Bei Retries senken wir die Temperatur leicht, damit es gehorcht
                temp = 0.7 if attempt == 0 else 0.5
                llm_response = query_llm(current_prompt, temp, max_tokens=250)

                if not llm_response or not llm_response.strip(): 
                    continue
                
                last_response = llm_response

                # Validierung
                validation = validate_response(llm_response, self, player_input, story_state)

                if validation.get("valid", True):
                    # Erfolg! Loop verlassen und antworten
                    self.chat_history.append((player_input, llm_response))
                    return llm_response

                # --- FEHLERFALL (Wenn wir hier sind, war valid=False) ---
                print(f"Versuch {attempt+1} fehlgeschlagen. Probleme: {validation.get('problems')}")
                
                # WICHTIG: Wir bauen den Prompt neu, BEHALTEN aber den Basis-Kontext!
                # Wir hängen die Kritik einfach hinten an den ursprünglichen Prompt an.
                
                error_instruction = (
                    f"\n\n[SYSTEM-MELDUNG: KORREKTUR ERFORDERLICH]\n"
                    f"Deine letzte Antwort verletzte folgende Regeln: {', '.join(validation.get('problems', []))}\n"
                    f"Die ungültige Antwort war: '{llm_response}'\n"
                    f"ANWEISUNG: Versuche es noch einmal. Beachte die Regeln! Verrate keine Geheimnisse."
                    f"\nNEUE ANTWORT:"
                )
                
                # Der neue Prompt ist: Alter Kontext + Fehlerhinweis
                current_prompt = base_prompt + error_instruction
                
                # 'continue' sorgt dafür, dass der Loop von vorne beginnt
                continue

            except Exception as e:
                print(f"LLM Error in Versuch {attempt+1}: {e}")
                continue

        # 5. Fallback (Wenn alle 3 Versuche scheitern)
        print("WARNUNG: Alle Versuche fehlgeschlagen. Nutze letzte Antwort.")
        self.chat_history.append((player_input, last_response))
        return last_response