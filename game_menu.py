import sys
from new_case import generate_new_case

def main_menu():
    print("Was möchtest du tun?")
    print("[1] Mit Personen reden")
    print("[2] Mordfall lösen")
    print("[3] Neuen Fall generieren")
    return input("> ").lower()


def conversation_menu(characters, story):
    print("\nMit wem möchtest du sprechen?")
    print("(Tippe 'back' um zurückzugehen.)\n")
    for key, char in characters.items():
        print(f"[{key}] {char.name} ({char.role})")

    choice = input("> ").lower()
    if choice in ["back", "exit"]:
        return choice

    try:
        choice = int(choice)
    except ValueError:
        print("Ungültige Eingabe. Bitte eine Zahl eingeben.\n")
        return None

    if choice not in characters:
        print("Ungültige Auswahl.\n")
        return None

    current_char = characters[choice]
    print(f"\nDu sprichst jetzt mit {current_char.name}.\n(Tippe 'back' um zurückzugehen.)\n")

    while True:
        player_input = input("Du: ").lower()
        if player_input in ["back", "exit"]:
            return player_input

        story.auto_add_clues(player_input)
        response = current_char.respond_to(player_input, story)
        print(f"{current_char.name}: {response}")
        print("\nAktueller Stand:")
        print(story.get_summary())
        print("=============================================================\n")


def solve_murder():
    print("Sie wollen den Mordfall lösen.")
    print("Sie haben nur EINEN Versuch!\n")
    print("Mit 'back' zurück zum Menü.")

    suspect = input("Mörder: ").lower()
    weapon = input("Waffe: ").lower()

    if "back" in [suspect, weapon]:
        return "back"
    if "exit" in [suspect, weapon]:
        return "exit"

    solved = (
        any(s in suspect for s in ["lady eleanore", "lady", "eleanore"]) and
        any(w in weapon for w in ["brieföffner", "blutiger brieföffner"])
    )

    if solved:
        print("Sie haben den Mordfall gelöst!\nGratulation!")
    else:
        print("Mindestens eine der Antworten war falsch. Sie haben verloren.")

    return "finish"


def generate_case_menu():
    """
    Menüpunkt für einen neuen Fall.
    Ersetzt die aktuelle Story und Charaktere durch einen frisch generierten Fall.
    """
    print("\nGeneriere einen neuen Fall...")
    case, story, characters = generate_new_case()
    print("Neuer Fall erstellt!\n")
    return story, characters
