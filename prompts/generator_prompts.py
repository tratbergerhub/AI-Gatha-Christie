# SCHRITT 1: Die Idee finden (Blueprint)
PROMPT_CREATE_BLUEPRINT = """
Du bist ein kreativer Showrunner.
Erfinde ein EINZIGARTIGES Setting und einen Cast für ein düsteres Kriminal-Drama ("Closed Circle").

VORGABEN:
1. Setting: Ein Ort an dem der Mord passierte (KEINE FORSCHUNGSSTATION).
2. Zeit: Irgendwann zwischen 1920 und 2100.
3. Cast:
   - 1 Opfer (Name + Rolle)
   - 3 Verdächtige (Name + Rolle + Archetyp).

Gib NUR folgendes JSON zurück:
{
  "setting_desc": "Kurze Beschreibung des Ortes",
  "year": "Das Jahr",
  "victim": { "name": "Name", "role": "Rolle" },
  "suspects": [
    { "id": "char_1", "name": "Name", "role": "Rolle" },
    { "id": "char_2", "name": "Name", "role": "Rolle" },
    { "id": "char_3", "name": "Name", "role": "Rolle" }
  ]
}
"""

# SCHRITT 2: Dein "Roman"-Prompt (Generisch)
PROMPT_BIBLE_GEN = """
Deine Rolle:
Du bist ein preisgekrönter Autor von psychologischen Thrillern. Du schreibst Literatur, keine Skripte.

Das Projekt:
Ich benötige die umfassende, romanhafte Hintergrund-Bibel für eine Kriminalgeschichte.
Setting: {setting_desc} im Jahr {year}.
Es gibt keine Spielmechaniken. Es zählt nur das gesprochene Wort und die psychologische Tiefe.

Der Cast:
Opfer: {victim_name} ({victim_role}).
Verdächtige:
1. {s1_name} ({s1_role})
2. {s2_name} ({s2_role})
3. {s3_name} ({s3_role})

Deine Aufgabe:
Schreibe eine detaillierte Ausarbeitung in Fließtext. Gehe bei jedem Charakter extrem in die Tiefe. Ich möchte wissen, wie sie riechen, wie sie denken, welche traumatischen Erinnerungen sie plagen.

BITTE ARBEITE FOLGENDE STRUKTUR EXAKT AB:

TEIL 1: DER TATORT (Der Polizeibericht)
- Atmosphäre: Beschreibe das Wetter und die Stimmung.
- Der Mord: Wie genau starb das Opfer? (Konstruiere etwas, das zur Zeit {year} passt).
- Die 3 Hard Facts: Definiere 3 physische Zustände (Beweise), die später beweisen werden, wer lügt.

TEIL 2: CHARAKTER-DOSSIER: {s1_name} ({s1_role})
(Mindestens 400 Wörter)
- Biografie & Trauma: Wer ist er? Warum ist er hier? Beschreibe seinen Schmerz.
- Die Tatnacht (Sein Geheimnis): Was hat er wirklich getan? (Er ist NICHT der Mörder, hat aber etwas Peinliches/Illegales getan).
- {s1_name} über {s2_name}: Beschreibe detailliert seinen Hass. Nenne eine konkrete Erinnerung/Streit.
- {s1_name} über {s3_name}: Beschreibe seine Verachtung. Welche konkrete Situation hat diesen Hass zementiert?

TEIL 3: CHARAKTER-DOSSIER: {s2_name} ({s2_role})
(Mindestens 400 Wörter)
- Biografie & Trauma: War sie/er früher glücklich? Beschreibe die psychische Kälte und Verzweiflung.
- Die Tatnacht (Ihr Geheimnis): Unschuldig am Mord, aber lügt trotzdem. Was verheimlicht sie? (Flucht? Affäre?).
- {s2_name} über {s1_name}: Warum fürchtet/hasst sie diese Person? Beschreibe eine Szene der Bedrohung.
- {s2_name} über {s3_name}: Warum verachtet sie diese Person? Hat sie ihn bei etwas Illegalem gesehen?

TEIL 4: CHARAKTER-DOSSIER: {s3_name} ({s3_role})
(Mindestens 400 Wörter)
- Biografie & Trauma: Wo kommt er her? Warum arbeitet er hier, obwohl er schlecht behandelt wird?
- Die Tatnacht (Sein Geheimnis): Unschuldig am Mord. Was war sein wahres Ziel? (Einbruch? Racheakt?).
- {s3_name} über {s1_name}: Warum hasst er diese Person? Nenne eine konkrete Demütigung.
- {s3_name} über {s2_name}: Was denkt er über diese Person? Hält er sie für falsch?

TEIL 5: DIE AUFLÖSUNG
- Der Mörder: Bestimme EINEN der drei als Täter. Sei eindeutig
- Das Motiv: Warum gerade jetzt? (Affekt/Hass).
- Die Lüge: Was behauptet der Mörder als Alibi?
- Der Beweis: Welcher "Hard Fact" aus Teil 1 beweist, dass das Alibi unmöglich ist?
"""

# SCHRITT 3: Überprüfung der Bibel
PROMPT_ANALYZE_BIBLE = """
Lies die folgende Story-Bibel aufmerksam durch.
Identifiziere, wer vom Autor als Mörder festgelegt wurde.

STORY BIBEL:
{bible_text}

GIB NUR EIN JSON ZURÜCK:
{{
  "murderer_id": "ID des Charakters (z.B. char_1)",
  "murderer_name": "Name des Charakters",
  "motive_summary": "Kurze Zusammenfassung des Motivs"
}}
"""

# SCHRITT 4: Intro für den Spieler
PROMPT_EXTRACT_STORY = """
Basierend auf der Story-Bibel, erstelle 'story.json'.

WICHTIG: Laut Bibel ist der Mörder: {murderer_name}.
Das 'logic_grid' muss darauf abgestimmt sein.

STORY BIBEL:
{bible_text}

FORMAT (JSON):
{{
  "meta": {{
    "title": "Titel",
    "setting": "{setting_desc}",
    "setting_year": "{year}"
  }},
  "presentation": {{
    "intro_header": "AKTE: {victim_name}",
    "intro_text": "Atmosphärischer Text für den Spieler. Nenne die 3 Hard Facts KLAR UND DEUTLICH.",
    "solution_text": "Die Auflösung: Wer war es und warum?"
  }},
  "logic_grid": {{
    "hard_facts": ["Fakt 1", "Fakt 2", "Fakt 3"],
    "murderer": "{murderer_name}"
  }}
}}
"""

# SCHRITT 5: Charakter-Daten für deinen Code
PROMPT_EXTRACT_CHAR = """
Erstelle das JSON für: {char_name} ({char_role}).

STATUS:
Laut Bibel ist der Mörder: {murderer_name}.
Bist du {char_name} der Mörder? 
- WENN JA: Setze "is_murderer": true. Deine Timeline muss deine LÜGE enthalten.
- WENN NEIN: Setze "is_murderer": false. Du hast Geheimnisse, aber nicht gemordet.

STORY BIBEL:
{bible_text}

REGELN:
1. Nutze für 'inner_motive' und 'relationships' die langen Texte aus der Bibel.
2. Das JSON ist die SUBJEKTIVE Sicht (Mörder lügt in Timeline, Unschuldige haben Geheimnisse).

FORMAT (JSON):
{{
  "id": "{char_id}",
  "name": "{char_name}",
  "role": "{char_role}",
  "age": 40,
  "is_murderer": true/false,
  "persona": {{
    "traits": ["..."],
    "speech_style": {{ "tone": "...", "quirks": ["..."] }},
    "inner_motive": "Langer Text aus Bibel..."
  }},
  "relationships": {{
    "{other_id_1}": "Langer Text über Hass auf {other_name_1}...",
    "{other_id_2}": "Langer Text über Hass auf {other_name_2}..."
  }},
  "account": {{
    "summary": "Alibi-Aussage",
    "alibi": {{ "statement": "...", "weakness": "..." }},
    "timeline": [
      {{ "time": "Zeit", "location": "...", "action": "...", "detail": "..." }}
    ]
  }},
  "suspicions": [
    {{ "target": "{other_id_1}", "rationale": "...", "hint_lines": ["..."] }},
    {{ "target": "{other_id_2}", "rationale": "...", "hint_lines": ["..."] }}
  ],
  "dialogue": {{
    "max_sentences": 4,
    "answer_style": "...",
    "negative_constraints": ["..."]
  }},
  "forbidden_phrases": ["..."]
}}
"""

# DER JSON-REPARATUR-PROMPT
PROMPT_FIX_JSON = """
ACHTUNG: Das JSON, das du gerade erstellt hast, enthält Syntaxfehler und konnte nicht geladen werden.
Fehlermeldung: {error_msg}

Häufige Ursachen:
1. Fehlende Kommas zwischen JSON-Feldern.
2. Nicht maskierte Anführungszeichen innerhalb von Texten (z.B. "Er sagte "Hallo"" ist falsch -> "Er sagte \\"Hallo\\"" ist richtig).
3. Echte Zeilenumbrüche im String (Nutze \\n statt Enter-Taste).

Hier ist dein fehlerhafter Output:
{raw_text}

AUFGABE:
Korrigiere die Syntaxfehler und gib NUR das valide JSON zurück. Kürze den Inhalt nicht.
"""