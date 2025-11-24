from llm_connector import query_llm
from consistency_manager import ConsistencyManager

class Character:
    def __init__(self, name, role, background):
        self.name = name 
        self.role = role # role in the game universe -> gardener, butler, chef, etc
        self.background = background # backgroundstory / context
        self.chat_history = []

    def build_prompt(self, player_input, story_state=None):
        world_info = ""

        if story_state:
            world_info = (
            f"Bekannte Personen: {', '.join(story_state.cast)}\n"
            f"Bekannte Orte: {', '.join(story_state.locations)}\n"
            f"Bekannte Hinweise: {', '.join(story_state.initial_clues)}\n\n"
            "Regel: Erfinde keine neuen Personen, Orte oder Gegenstände. "
            "Wenn etwas unbekannt ist, sag höflich, dass du es nicht weißt.\n\n"
            )
        system_prompt = (
        f"{world_info}"
        f"Du bist {self.name}, {self.role}.\n"
        f"{self.background}\n"
        )

        history = "\n".join([f"Spieler: {h[0]}\n{self.name}: {h[1]}" for h in self.chat_history])
        full_prompt = f"{system_prompt}\n{history}\nSpieler: {player_input}\n{self.name}"
        return full_prompt
    


    def respond_to(self, player_input, story_state=None):
        prompt = self.build_prompt(player_input, story_state)
        response = query_llm(prompt)
            
        # Konsistenzfilter
        # if story_state:
        #     response = ConsistencyManager.filter_response(response, story_state)

        self.chat_history.append((player_input, response))
        return response
    



