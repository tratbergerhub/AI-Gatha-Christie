class GameMaster:

    def __init__(self, story_state):
        self.story = story_state

    def check_solution(self, suspect, location, weapon):
        sol = self.story.solution
        correct = 0

        if suspect.lower() == sol["killer"].lower():
            correct += 1
        if location.lower() == sol["location"].lower():
            correct += 1
        if weapon.lower() == sol["weapon"].lower():
            correct += 1

        return correct
