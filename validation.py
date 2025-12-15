from llm_connector import query_llm
import json
from storyState import StoryState

def validate_response(response, character, player_input: str, story_state: StoryState) -> dict:
    """
    Uses a second LLM to check if the character response breaks any defined rules.
    Returns a dict like:
    {
        "valid": True/False,
        "problems": ["Hat gestanden", "Hat einen neuen Ort erfunden"],
        "suggestion": "Bitte vermeiden Sie Geständnisse in dieser Form."
    }
    """
    prompt_parts = [
        "Du bist ein strenger Regelprüfer in einem Detektivspiel.",
        "Analysiere die folgende Antwort eines Charakters und entscheide, ob sie gegen Regeln oder Verhalten verstößt.",
        "Antworte immer im JSON-Format.",

        "\n[Spielerfrage]",
        player_input,

        "\n[Antwort des Charakters]",
        response,

        "\n[Wahrheiten (nicht sagen!)]",
        *[f"- {t}" for t in character.truths],

        "\n[Lügen / Auslassungen]",
        *[f"- {l}" for l in character.lies],

        "\n[Geheimnisse]",
        *[f"- {s}" for s in character.secrets],

        "\n[Verhalten]",
        f"- Geständnisse erlaubt: {not character.behavior_rules.get('no_confession', True)}",
        f"- Direkte Anschuldigungen erlaubt: {not character.behavior_rules.get('avoid_direct_accusations', True)}",
        "- Keine Erfindung neuer Personen, Orte oder Objekte.",

        "\nGib ein JSON zurück wie:",
        '{ "valid": false, "problems": ["Geständnis", "Erfundene Person"], "suggestion": "Vermeiden Sie direkte Geständnisse." }'
    ]

    prompt = "\n".join(prompt_parts)

    try:
        raw_output = query_llm(prompt, 0.0, max_tokens=300)
        parsed = json.loads(raw_output)
        return parsed
    except Exception as e:
        return {
            "valid": True,
            "problems": [],
            "suggestion": None,
            "error": str(e)
        }
