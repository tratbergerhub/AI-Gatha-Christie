import sys
from character import Character
from storyState import StoryState
from prompts.global_rules import GLOBAL_RULES
from game_menu import main_menu, conversation_menu, solve_murder
from prompts.prompt_loader import load_character_prompts


def main():
    story = StoryState()
    loaded_prompts = load_character_prompts()

    # Characters automatisch registrieren
    characters = {}

    for idx, (name, config) in enumerate(loaded_prompts.items(), start=1):
            characters[str(idx)] = Character(
            name=name,
            role=config["role"], 
            background = f"{config['prompt']}\n\n{GLOBAL_RULES}"
        )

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
