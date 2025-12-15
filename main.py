# import sys
# from character import Character
# from storyState import StoryState
# from game_menu import main_menu, conversation_menu, solve_murder
# from prompts.prompt_loader import load_characters
# from case_generator import CaseGenerator
# from story_generator import build_story_from_case

# def main():
#     """
#     Hauptfunktion des Spiels.
    
#     Initialisiert die Haupt-StoryState und alle Charaktere.
#     Druckt dann den Hauptloop ab, in dem der Spieler entscheiden kann,
#     ob er mit einem Charakter sprechen, den Mordfall lösen oder einen neuen Fall generieren möchte.
#     Beendet das Spiel, wenn der Spieler 'exit' eingibt.
#     """

#     # --- Standardfall laden ---
#     case = CaseGenerator().generate()
#     story, characters = build_story_from_case(case)

#     print("\nWillkommen Detektiv.\n")
#     print("Tippe 'exit' zum Beenden.\n")

#     # Hauptloop
#     while True:
#         print("\nHauptmenü:")
#         print("[1] Mit Personen reden")
#         print("[2] Mordfall lösen")
#         print("[3] Neuen Fall generieren")
#         choice = input("> ").lower()

#         if choice == "exit":
#             print("Spiel beendet. Auf Wiedersehen!")
#             sys.exit(0)

#         elif choice == "1":
#             result = conversation_menu(characters, story)
#             if result in ["exit"]:
#                 print("Spiel beendet. Auf Wiedersehen!")
#                 sys.exit(0)
#             elif result == "back":
#                 continue

#         elif choice == "2":
#             result = solve_murder()
#             if result in ["exit", "finish"]:
#                 print("Spiel beendet. Auf Wiedersehen!")
#                 sys.exit(0)
#             elif result == "back":
#                 continue

#         elif choice == "3":
#             # Neuer Fall generieren
#             case = CaseGenerator().generate()
#             story, characters = build_story_from_case(case)
#             print(f"\nNeuer Fall generiert: {case.title}")
#             print(f"Setting: {case.setting}, Opfer: {case.victim}")
#             print("Charaktere: " + ", ".join([s.name for s in case.suspects]))
#             print("Hinweise: " + ", ".join(case.clues))

#         else:
#             print("Unbekannter Befehl. Tippe '1', '2', '3' oder 'exit'.")

# if __name__ == "__main__":
#     main()



import sys
from character import Character
from storyState import StoryState
from prompts.global_rules import GLOBAL_RULES
from game_menu import main_menu, conversation_menu, solve_murder
from prompts.prompt_loader import load_characters, load_story_data
import time


# --- Hilfsfunktion für den Effekt ---
def typewriter_print(text, delay=0.01):
    """Gibt Text Zeichen für Zeichen aus."""
    if not text: return
    
    for char in text:
        sys.stdout.write(char)
        sys.stdout.flush()
        # Bei Punkten oder Zeilenumbrüchen etwas länger warten für Lesbarkeit
        if char == "\n":
            time.sleep(delay * 10)
        elif char in [".", "!", "?"]:
            time.sleep(delay * 5)
        else:
            time.sleep(delay)
    print() # Zeilenumbruch am Ende sicherstellen

def main():
    story_data = load_story_data()
    characters = load_characters()

    story = StoryState()
    story.register_characters(characters)

    # 3. Intro abspielen
    if story_data:
        # Titel fett/groß ausgeben
        title = story_data.get("title", "Fallakte")
        print("\n" + "="*60)
        print(f"   AKTE: {title.upper()}")
        print("="*60 + "\n")
        
        # Den Intro-Text holen
        intro_text = story_data.get("presentation", {}).get("intro_text", "")
        
        # Den Text auch im StoryState speichern (falls die LLMs ihn später brauchen)
        # Dazu müsstest du in storyState.py evtl. 'self.intro_text = ""' anlegen
        # story.intro_text = intro_text 

        # Ausgabe mit Effekt
        typewriter_print(intro_text)
        
        print("\n" + "="*60 + "\n")
    else:
        print("Warnung: Keine Story-Daten geladen.\n")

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
            result = solve_murder(characters)
            if result in ["exit", "finish"]:
                print("Spiel beendet. Auf Wiedersehen!")
                sys.exit(0)
            elif result == "back":
                continue


if __name__ == "__main__":
    main()
