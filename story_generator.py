from character import Character
from storyState import StoryState

def build_story_from_case(case):
    story = StoryState()
    story.location = case.location
    story.clues_found = []
    story.initial_clues = case.clues

    characters = {}

    for idx, suspect in enumerate(case.suspects, start=1):
        profile = {
            "name": suspect.name,
            "role": suspect.role,
            "personality": ["angespannt", "defensiv"],
            "speech_style": {"tone": "zurückhaltend"},
            "truths": suspect.truths,
            "lies_or_omissions": suspect.lies,
            "secrets": suspect.secrets,
            "motive": suspect.motive,
            "behavior_rules": {
                "no_confession": True,
                "avoid_direct_accusations": True,
                "does_not_invent_facts": True
            },
            "conversation_guidance": {}
        }

        characters[idx] = Character(profile)

    story.register_characters(characters)
    return story, characters
