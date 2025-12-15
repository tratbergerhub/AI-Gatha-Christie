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
        # print("\nAktueller Stand:")
        # print(story.get_summary())
        print("=============================================================\n")


def solve_murder(characters):
    print("Sie wollen den Mordfall lösen.")
    print("Sie haben nur EINEN Versuch!\n")
    print("Mit 'back' zurück zum Menü.")

    # 1. Get User Input
    user_suspect = input("Wer ist der Mörder? ").lower().strip()
    if user_suspect == "back": return "back"
    if user_suspect == "exit": return "exit"



    # 2. Find the REAL Killer and Weapon from loaded data
    real_killer = None

    for char in characters.values():
        # We look for the flag we added to the JSON
        if getattr(char, "is_murderer", False): 
            real_killer = char
            break
    
    if not real_killer:
        print("Fehler: Kein Mörder in den Daten definiert!")
        return "back"

    # 3. Check if User is Correct (Fuzzy Matching)
    # We check if the user's input appears inside the killer's name (e.g. "James" in "James Whitmore")
    
    suspect_correct = user_suspect in real_killer.name.lower() or user_suspect in real_killer.role.lower()
    
    # 4. Result
    if suspect_correct:
        print("\n------------------------------------------------")
        print("GRATULATION! SIE HABEN DEN FALL GELÖST!")
        print(f"Es war {real_killer.name}.")
        print("------------------------------------------------\n")
        return "finish"
    else:
        print("\n------------------------------------------------")
        print("Das ist leider FALSCH.")
        if not suspect_correct:
            print(f"Sie haben die falsche Person verdächtigt.")
        print("Der Mörder entkommt...")
        print("------------------------------------------------\n")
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
