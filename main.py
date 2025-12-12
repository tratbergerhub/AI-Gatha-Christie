import sys
from character import Character
from storyState import StoryState
from game_menu import main_menu, conversation_menu, solve_murder
from prompts.prompt_loader import load_characters
from case_generator import CaseGenerator
from story_generator import build_story_from_case

def main():
    """
    Hauptfunktion des Spiels.
    
    Initialisiert die Haupt-StoryState und alle Charaktere.
    Druckt dann den Hauptloop ab, in dem der Spieler entscheiden kann,
    ob er mit einem Charakter sprechen, den Mordfall lösen oder einen neuen Fall generieren möchte.
    Beendet das Spiel, wenn der Spieler 'exit' eingibt.
    """

    # --- Standardfall laden ---
    case = CaseGenerator().generate()
    story, characters = build_story_from_case(case)

    print("\nWillkommen Detektiv.\n")
    print("Tippe 'exit' zum Beenden.\n")

    # Hauptloop
    while True:
        print("\nHauptmenü:")
        print("[1] Mit Personen reden")
        print("[2] Mordfall lösen")
        print("[3] Neuen Fall generieren")
        choice = input("> ").lower()

        if choice == "exit":
            print("Spiel beendet. Auf Wiedersehen!")
            sys.exit(0)

        elif choice == "1":
            result = conversation_menu(characters, story)
            if result in ["exit"]:
                print("Spiel beendet. Auf Wiedersehen!")
                sys.exit(0)
            elif result == "back":
                continue

        elif choice == "2":
            result = solve_murder()
            if result in ["exit", "finish"]:
                print("Spiel beendet. Auf Wiedersehen!")
                sys.exit(0)
            elif result == "back":
                continue

        elif choice == "3":
            # Neuer Fall generieren
            case = CaseGenerator().generate()
            story, characters = build_story_from_case(case)
            print(f"\nNeuer Fall generiert: {case.title}")
            print(f"Setting: {case.setting}, Opfer: {case.victim}")
            print("Charaktere: " + ", ".join([s.name for s in case.suspects]))
            print("Hinweise: " + ", ".join(case.clues))

        else:
            print("Unbekannter Befehl. Tippe '1', '2', '3' oder 'exit'.")

if __name__ == "__main__":
    main()
