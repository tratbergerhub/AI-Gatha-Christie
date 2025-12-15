from llm_connector import query_llm
import json
from storyState import StoryState

def validate_response(response: str, character, player_input: str, story_state: StoryState) -> dict:
    """
    Validiert die Antwort basierend auf den neuen 'negative_constraints' und der Timeline.
    """

    # 1. Hard Check: Verbotene Phrasen (Game Over Prevention)
    response_lower = response.lower()
    for phrase in character.forbidden_phrases:
        if phrase.lower() in response_lower:
            return {
                "valid": False,
                "problems": [f"Verbotene Phrase genutzt: '{phrase}'"],
                "suggestion": "Formuliere das um, ohne diese Worte."
            }

    # 2. LLM Check: Inhaltliche Prüfung
    # Wir bauen eine Liste der Dinge, die der Charakter NICHT sagen darf
    constraints = character.negative_constraints
    
    # Timeline-Geheimnisse extrahieren (alles was (GEHEIM) hat)
    secrets = []
    for entry in character.timeline:
        if "(GEHEIM)" in entry.get("action", "") or "(GEHEIM)" in entry.get("detail", ""):
            secrets.append(f"{entry['time']}: {entry['action']} - {entry['detail']}")

    prompt_parts = [
        "Du bist ein Supervisor für ein Detektiv-Rollenspiel.",
        f"Charakter: {character.name}",
        "Prüfe die Antwort auf Logikfehler und Verrat von Geheimnissen.",
        
        "\n[SPIELER FRAGE]",
        player_input,
        
        "\n[ANTWORT DES CHARAKTERS]",
        response,
        
        "\n[REGELN - WAS VERBOTEN IST]",
        "1. Der Charakter darf folgende Dinge NICHT freiwillig verraten (Geheimnisse):",
        *[f"   - {c}" for c in constraints],
        *[f"   - GEHEIMNIS: {s}" for s in secrets],
        "2. Erfinde keine neuen Personen oder Orte.",
        "3. Keine Geständnisse, solange nicht massiver Druck ausgeübt wird.",
        
        "\n[AUFGABE]",
        "Antworte als JSON: { 'valid': boolean, 'problems': ['...'] }.",
        "Setze valid=false, wenn ein Geheimnis zu früh verraten wurde oder die Antwort unlogisch ist."
    ]

    prompt = "\n".join(prompt_parts)

    try:
        # Strenge Temperatur für den Richter
        raw = query_llm(prompt, 0.0, max_tokens=300)
        clean = raw.replace("```json", "").replace("```", "").strip()
        return json.loads(clean)
    except:
        return {"valid": True, "problems": []}