import sys
from character import Character
from storyState import StoryState
from prompts.global_rules import GLOBAL_RULES
from game_menu import main_menu, conversation_menu, solve_murder
from prompts.prompt_loader import load_characters


def main():
    story = StoryState()
    characters = load_characters()
    story.register_characters(characters)

    print("\nWillkommen Detektiv.\n")
    print("Tippe 'exit' zum Beenden.\n")

    # Hauptloop
    while True:
        choice = main_menu()
        if choice == "exit":
            print("Spiel beendet. Auf Wiedersehen!")
            sys.exit(0)
        elif choice == "1":
            result = conversation_menu(characters, story)
            if result == "exit":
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


if __name__ == "__main__":
    main()
