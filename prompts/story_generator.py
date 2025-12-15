import json
import re
import os
import time
import random
from llm_connector import query_llm
from prompts.generator_prompts import (
    PROMPT_CREATE_BLUEPRINT,
    PROMPT_BIBLE_GEN,
    PROMPT_ANALYZE_BIBLE,
    PROMPT_EXTRACT_STORY,
    PROMPT_EXTRACT_CHAR,
    PROMPT_FIX_JSON
)

class StoryGenerator:
    def __init__(self, story_path="prompts", char_path="prompts/characters"):
        self.story_dir = story_path
        self.char_dir = char_path
        os.makedirs(self.story_dir, exist_ok=True)
        os.makedirs(self.char_dir, exist_ok=True)

    def _clean_json(self, raw_text):
        if not raw_text: return ""
        text = raw_text.replace("```json", "").replace("```", "")
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match: return match.group(0)
        return text.strip()

    def generate_story(self):
        print("\n=== START: STORY GENERATOR ===")

        # --- SCHRITT 1: BLUEPRINT ---
        print("1. Erfinde Szenario (Blueprint)...")
        # Random Theme Injection (optional, damit es nicht immer Mars ist)
        themes = ["U-Boot (1940)", "Mars (2050)", "Kloster (1400)", "Villa (1920)"]
        forced = random.choice(themes)
        
        bp_prompt = PROMPT_CREATE_BLUEPRINT + f"\n\nSETTING VORGABE: {forced}"
        raw_bp = query_llm(bp_prompt, temp=0.9)
        
        if not raw_bp: # TIMEOUT CHECK
            print("FEHLER: Timeout beim Blueprint. Abbruch.")
            return False

        try:
            blueprint = json.loads(self._clean_json(raw_bp))
            suspects = blueprint['suspects']
            print(f"   -> {blueprint['setting_desc']}")
        except:
            print("FEHLER: Blueprint JSON defekt.")
            return False

        # --- SCHRITT 2: BIBEL (Der kritische Teil) ---
        print("2. Schreibe Bibel (Das dauert lange)...")
        prompt_bible = PROMPT_BIBLE_GEN.format(
            setting_desc=blueprint['setting_desc'],
            year=blueprint['year'],
            victim_name=blueprint['victim']['name'],
            victim_role=blueprint['victim']['role'],
            s1_name=suspects[0]['name'], s1_role=suspects[0]['role'],
            s2_name=suspects[1]['name'], s2_role=suspects[1]['role'],
            s3_name=suspects[2]['name'], s3_role=suspects[2]['role']
        )
        
        # Retry-Logik für die Bibel, da sie am öftesten fehlschlägt
        bible_text = self._query_with_retry(prompt_bible, temp=0.8, max_tokens=15000)
        
        if not bible_text: # ABBRUCH-BEDINGUNG
            print("KRITISCHER FEHLER: Konnte Bibel nicht generieren (Timeout).")
            print("Breche ab, bevor inkonsistente Daten entstehen.")
            return False

        # --- SCHRITT 2.5: ANALYSE (Wer ist der Mörder?) ---
        print("2.5 Analysiere Bibel auf Konsistenz...")
        analyze_prompt = PROMPT_ANALYZE_BIBLE.format(bible_text=bible_text)
        raw_analysis = query_llm(analyze_prompt, temp=0.1)
        
        if not raw_analysis:
            print("FEHLER: Konnte Bibel nicht analysieren.")
            return False
            
        try:
            analysis = json.loads(self._clean_json(raw_analysis))
            murderer_name = analysis.get("murderer_name", "Unbekannt")
            print(f"   -> Bibel sagt: Mörder ist {murderer_name}")
        except:
            print("WARNUNG: Analyse fehlgeschlagen. Nutze Fallback.")
            murderer_name = "Unbekannt"

        # --- SCHRITT 3: STORY JSON ---
        print("3. Erstelle story.json...")
        prompt_story = PROMPT_EXTRACT_STORY.format(
            bible_text=bible_text,
            setting_desc=blueprint['setting_desc'],
            victim_name=blueprint['victim']['name'],
            murderer_name=murderer_name # <--- Wir nutzen das Wissen aus der Bibel
        )
        
        raw_story = query_llm(prompt_story, temp=0.1, max_tokens=15000)
        print(raw_story)
        if raw_story:
            self._save_json_with_retry(os.path.join(self.story_dir, "story.json"), raw_story)
        else:
            print("FEHLER: story.json konnte nicht generiert werden.")

        # --- SCHRITT 4: CHARAKTERE ---
        print("4. Generiere Charaktere...")
        self._cleanup_old_characters()

        for s in suspects:
            print(f"   -> {s['name']}...")
            others = [x for x in suspects if x['id'] != s['id']]
            
            prompt_char = PROMPT_EXTRACT_CHAR.format(
                bible_text=bible_text,
                char_name=s['name'],
                char_role=s['role'],
                char_id=s['id'],
                year=blueprint['year'],
                murderer_name=murderer_name, # <--- Wichtig für Konsistenz
                other_id_1=others[0]['id'], other_name_1=others[0]['name'],
                other_id_2=others[1]['id'], other_name_2=others[1]['name']
            )
            
            raw_char = query_llm(prompt_char, temp=0.2, max_tokens=12000)
            
            if raw_char:
                self._save_json_with_retry(os.path.join(self.char_dir, f"{s['id']}.json"), raw_char)
            else:
                print(f"FEHLER: Timeout bei Charakter {s['name']}")
            
            time.sleep(1)

        print("=== FERTIG ===")
        return True

    def _query_with_retry(self, prompt, temp, max_tokens, retries=2):
        """Hilfsfunktion für harte Timeouts"""
        for i in range(retries + 1):
            res = query_llm(prompt, temp, max_tokens)
            if res and len(res) > 50: # Check ob Antwort valide wirkt
                return res
            print(f"   (Timeout/Fehler... Versuch {i+1} von {retries+1})")
            time.sleep(2)
        return None

    def _save_json_with_retry(self, filepath, raw_text, max_retries=1):
        # ... (Dein existierender Code mit PROMPT_FIX_JSON) ...
        # Kopiere die Funktion aus der vorherigen Antwort
        current_text = raw_text
        print(current_text)
        for attempt in range(max_retries + 1):
            try:
                clean = self._clean_json(current_text)
                data = json.loads(clean, strict=False)
                with open(filepath, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                return
            except json.JSONDecodeError as e:
                if attempt < max_retries:
                    print(f"   [JSON FIX] Reparatur Versuch {attempt+1}...")
                    repair_prompt = PROMPT_FIX_JSON.format(error_msg=str(e), raw_text=current_text)
                    current_text = query_llm(repair_prompt, temp=0.1)
                else:
                    print(f"   [ERROR] Konnte {filepath} nicht speichern.")

    def _cleanup_old_characters(self):
        if os.path.exists(self.char_dir):
            for f in os.listdir(self.char_dir):
                if f.endswith(".json"):
                    os.remove(os.path.join(self.char_dir, f))