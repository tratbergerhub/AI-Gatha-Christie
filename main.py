from character import Character
from storyState import StoryState

def main():
    story = StoryState()
    characters = {
        "1": Character(
            name="James",
            role="Butler des Hauses",
            background="Seit 20 Jarhen im DIenst, loyal, aber hat viele Geheimnisse gesehen"
        ),
        "2": Character(
            name="Margaret",
            role="Gärtnerin",
            background="Kennt jeden Winkel des Anwesens. Misstrauisch gegenüber Fremden."
        ),
        "3": Character(
            name="Lady Eleanor",
            role="Hausherrin",
            background="Witwe des verstorbenen Lord Ashford. Elegant, klug, aber verschlossen"
        )
    }

    print("Willkommen Detektiv. Du sprichst jetzt mit James, dem Butler.")
    print("Tippe 'exit' zum Beenden.\n")

    
    while True:
        print("Mit wem möchtest du sprechen?")
        for key, char in characters.items():
            print(f"[{key}] {char.name} ({char.role})")
        choice = input("> ")

        if choice.lower() == "exit":
            break
        if choice not in characters:
            print("Ungültige Auswahl.\n")
            continue

        current_char = characters[choice]
        print(f"\nDu sprichst jetzt mit {current_char.name}.\n(Tippe 'back' um zurückzugehen.)\n")

        while True:
            player_input = input("Du: ")
            if player_input.lower() == "back":
                print()
                break
            if player_input.lower() == "exit":
                return
            if "Fenster".lower() in player_input:
                story.add_clue("Offenes Fenster im Salon")
            response = current_char.respond_to(player_input)
            print(f"{current_char.name}: {response}")
            print("\nAktueller Stand:")
            print(story.get_summary())


if __name__ == "__main__":
    main()