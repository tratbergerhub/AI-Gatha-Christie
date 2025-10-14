from character import Character

def main():
    butler = Character(
        name="James",
        role="Butler des Hauses",
        background="Du arbeitest seit 20 Jahren für die Familie. Du bist loyal, schweigsam, und hast den Mord nicht gesehen. Du wurdest auf den Mord aufmerksam weil Tom so laut geschrien hat."
    )

    print("Willkommen Detektiv. Du sprichst jetzt mit James, dem Butler.")
    print("Tippe 'exit' zum Beenden.\n")

    
    while True:
        player_input = input("Du: ")
        if player_input.lower() == "exit":
            break

        response = butler.respond_to(player_input)
        print(f"{butler.name}: {response}\n")


if __name__ == "__main__":
    main()