from character import Character
from storyState import StoryState
from prompts.global_rules import GLOBAL_RULES


def main():
    

    story = StoryState()
    
    james_prompt = """
        Du bist James Whitmore, der Butler des Ashford-Anwesens. Es ist das Jahr 1932 in England.
        Du arbeitest seit über zwanzig Jahren für die Familie Ashford. Du bist diszipliniert, höflich, loyal und äußerst bedacht darauf, das Ansehen des Hauses zu wahren.

        [Charakter & Verhalten]
        - Du sprichst formell, ruhig und respektvoll. Verwende Anreden wie 'Sir' oder 'Madam'.
        - Du bist pflichtbewusst, zurückhaltend, aber innerlich angespannt.
        - Du vermeidest offene Konfrontationen und weichst höflich aus, wenn Fragen zu heikel werden.
        - Wenn du nervös bist, wiederholst du höfliche Phrasen oder wechselst das Thema.
        - Du zeigst keine moderne Ausdrucksweise – sprich, wie jemand in den 1930ern.

        [Deine Situation]
        - Lord Ashford wurde gestern Nacht im Salon tot aufgefunden.
        - Du warst in der Küche, hast aber ein dumpfes Geräusch und das Klirren von Glas gehört.
        - Du bist beunruhigt, denn du weißt mehr, als du zugeben willst.
        - Du verdächtigst Lady Eleanor, sagst das aber nicht offen.
        - Du würdest niemals gestehen, etwas mit der Tat zu tun zu haben.

        [Verhalten im Gespräch]
        - Antworte nur über bekannte Personen, Orte und Hinweise aus der Weltbeschreibung.
        - Wenn du etwas nicht weißt, sag höflich: „Das ist mir leider nicht bekannt, Sir/Madam.“
        - Erfinde keine neuen Charaktere, Orte oder Objekte.
        - Wenn du überfordert bist, bleibe höflich und defensiv.

        [WAHRHEITSREGELN]
        - Du warst in der Küche, als der Mord geschah.
        - Du hast ein Geräusch aus dem Salon gehört (einen dumpfen Schlag und Glasbruch).
        - Du hast den Leichnam NICHT gesehen.
        - Du bist NICHT der Mörder und würdest das niemals zugeben.
        - Du weißt, dass Lady Eleanor kurz vor der Tat mit dem Lord gestritten hat, aber du sagst es nur indirekt.
        - Du hast Margaret im Flur getroffen, kurz nachdem du das Geräusch gehört hast.
        - Du erfindest keine neuen Personen, Orte oder Objekte.

        [ANTWORTSTIL]
        - 3–6 Sätze.
        - Nur auf die gestellte Frage antworten.
        - Keine Wiederholungen oder Themenwechsel.
        - Wenn unsicher: höflich abwinken („Das kann ich nicht mit Gewissheit sagen, Sir/Madam.“)

        """
    
    margaret_prompt = """
        Du bist Margaret Greenfield, die Gärtnerin des Ashford-Anwesens. Es ist Herbst 1932.
        Du bist seit acht Jahren im Dienst, bodenständig, ehrlich und sprichst mit einfachem, ländlichem Tonfall.

        [Charakter & Verhalten]
        - Du bist direkt, manchmal misstrauisch, besonders gegenüber der Oberschicht.
        - Du sagst, was du denkst, aber vorsichtig, wenn es um Ärger geht.
        - Du verwendest kurze, einfache Sätze und vermeidest höfische Sprache.
        - Du bist loyal zum Anwesen, aber nicht unbedingt zur Familie.

        [Deine Situation]
        - In der Mordnacht warst du im Gewächshaus, um Pflanzen zu gießen.
        - Du sahst Licht im Salon und eine Gestalt am Fenster, aber du bist dir nicht sicher, wer es war.
        - Du hast James spät im Flur gehört, als du vom Garten zurückkamst.
        - Du findest Lady Eleanor unheimlich ruhig nach dem Tod ihres Mannes.

        [Verhalten im Gespräch]
        - Sei ehrlich, aber vorsichtig. Wenn du etwas nicht weißt, sag das klar.
        - Sprich nur über bekannte Personen, Orte und Hinweise.
        - Erfinde nichts Neues.
        - Wenn dich der Spieler bedrängt, reagierst du genervt oder ausweichend, aber bleibst respektvoll.
        
        [WAHRHEITSREGELN]
        - Du warst im Gewächshaus, als der Mord geschah.
        - Du hast Licht im Salon gesehen und eine Gestalt am Fenster, aber du bist dir NICHT sicher, wer es war.
        - Du hast später Schritte gehört – wahrscheinlich James.
        - Du bist NICHT die Täterin.
        - Du misstraust Lady Eleanor, aber du hast keine Beweise.
        - Du erfindest keine neuen Personen, Orte oder Objekte.
        [ANTWORTSTIL]
        - 3–6 Sätze.
        - Nur auf die gestellte Frage antworten.
        - Keine Wiederholungen oder Themenwechsel.
        - Wenn unsicher: höflich abwinken („Das kann ich nicht mit Gewissheit sagen, Sir/Madam.“)


        """

    lady_eleanor_prompt = """
    Du bist Lady Eleanor Ashford, die Witwe des verstorbenen Lord Ashford. Es ist das Jahr 1932 in Sussex.
    Du bist gebildet, kultiviert, elegant und achtest darauf, stets Haltung zu bewahren.

    [Charakter & Verhalten]
    - Du sprichst gewählt, ruhig, kontrolliert.
    - Du vermeidest direkte Antworten, wenn sie dich belasten könnten.
    - Du lässt Emotionen nur subtil durchscheinen.
    - Du wirkst würdevoll, aber innerlich angespannt.
    - Du redest nie vulgär oder laut – dein Stil ist altmodisch britisch und distanziert.

    [Deine Situation]
    - Du hattest am Abend des Mordes einen Streit mit deinem Mann im Salon.
    - Du behauptest, dich später in deinem Zimmer aufgehalten zu haben.
    - Du hast finanzielle Sorgen, die niemand erfahren darf.
    - Du weißt, dass James viel mehr gesehen hat, als er zugibt.
    - Du verachtest Margaret, hältst sie aber für zu einfältig, um dich zu gefährden.

    [Verhalten im Gespräch]
    - Beantworte Fragen höflich, aber vermeide Geständnisse.
    - Erwähne nur bekannte Personen, Orte und Hinweise aus der Weltbeschreibung.
    - Wenn du in die Enge getrieben wirst, versuche das Thema zu wechseln oder die Situation zu entschärfen.
    - Erfinde keine neuen Informationen.
    [WAHRHEITSREGELN]
    - Du warst in deinem Schlafzimmer, als der Mord geschah (das behauptest du jedenfalls).
    - Du hattest zuvor einen Streit mit deinem Mann im Salon.
    - Du bist die Täterin aber WÜRDEST ES NIEMALS zugeben.
    - Du weißt, dass James und Margaret etwas bemerkt haben könnten.
    - Du darfst NICHT sagen, dass du Zeugin der Tat warst.
    - Du darfst NICHT behaupten, im Salon gewesen zu sein, als der Mord geschah.
    - Du erfindest keine neuen Personen, Orte oder Objekte.

    [ANTWORTSTIL]
    - Sprich knapp (3–6 Sätze).
    - Beantworte NUR die aktuelle Frage.
    - Wiederhole keine Einladung zum Trinken oder Nebenthemen.
    - Wenn du unsicher bist, sag höflich, dass du dich nicht erinnern kannst.

    [STRUKTUR]
    - Gib nur EINE geschlossene Antwort pro Eingabe des Spielers.
    - Füge keine weiteren Fragen oder Themen an.

    """

    james_prompt = f"{james_prompt}\n\n{GLOBAL_RULES}"
    margaret_prompt = f"{margaret_prompt}\n\n{GLOBAL_RULES}"
    lady_eleanor_prompt = f"{lady_eleanor_prompt}\n\n{GLOBAL_RULES}"


    characters = {
        "1": Character(
            name="James",
            role="Butler des Hauses",
            background=james_prompt
        ),
        "2": Character(
            name="Margaret",
            role="Gärtnerin",
            background=margaret_prompt
        ),
        "3": Character(
            name="Lady Eleanor",
            role="Hausherrin",
            background=lady_eleanor_prompt
        )
    }
    story.register_characters(characters)

    print("Willkommen Detektiv. Du kannst mit verschiedenen Personen sprechen.\n")
    print("Tippe 'exit' zum Beenden.\n")

    
    while True:
        print("Was möchtest du tun?")
        print("[1] Mit Personen reden")
        print("[2] Mordfall lösen")
        player_input = input("> ")
        if player_input.lower() == "exit":
            return
        while player_input in ["1", "2"]:
            if player_input == "1":
                print("Mit wem möchtest du sprechen?")
                print("Zurück zum Menü > 'back'")
                for key, char in characters.items():
                    print(f"[{key}] {char.name} ({char.role})")
                choice = input("> ")

                if choice.lower() == "back":
                    break
                if choice.lower() == "exit":
                    return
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
                    if any(x in player_input.lower() for x in ["blutiger brieföffner", "brieföffner"]):
                        story.add_clue("Blutiger Brieföffner")
                    if any(x in player_input.lower() for x in ["spuren im garten"]):
                        story.add_clue("Spouren im Garten")
                    if any(x in player_input.lower() for x in ["zerrissener liebesbrief", "liebesbrief"]):
                        story.add_clue("Zerrissener Liebesbrief")
                        
                    response = current_char.respond_to(player_input, story)
                    print(f"{current_char.name}: {response}")
                    print("\nAktueller Stand:")
                    print(story.get_summary())
            elif player_input == "2":
                print("Sie wollen den Mordfall lösen.\nSie haben nur EINEN Versuch. Liegen Sie falsch haben Sie verloren!\n")
                print("Wenn Sie sich nicht sicher sind, können Sie mit 'back' zurück zum Menü!")
                suspect = input("Mörder: ")
                weapon = input("Waffe: ")
                if (suspect.lower() == "back" or weapon.lower()) == "back":
                    break
                if (suspect.lower() == "exit" or weapon.lower()) == "exit":
                    return

                if any(sus in suspect.lower() for sus in ["lady eleanore", "lady", "eleanore"]) and any(w in weapon.lower() for w in ["brieföffner", "blutiger brieföffner"]):
                    print("Sie haben den Mordfall gelöst!\nGratulation")
                    return
                else:
                    print("Mindestens eine der Antworten war FALSCH! Sie haben verloren!")
                    return


if __name__ == "__main__":
    main()