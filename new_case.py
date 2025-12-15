from case_generator import CaseGenerator
from story_generator import build_story_from_case

def generate_new_case():
    """
    Erzeugt einen neuen Murder-Mystery-Fall:
    - CaseBlueprint über CaseGenerator
    - StoryState + Character-Objekte über build_story_from_case
    """
    case = CaseGenerator().generate()
    story, characters = build_story_from_case(case)
    return case, story, characters
