from llm_connector import query_llm

class Character:
    def __init__(self, name, role, background):
        self.name = name 
        self.role = role # role in the game universe -> gardener, butler, chef, etc
        self.background = background # backgroundstory / context
        self.chat_history = []

    def build_prompt(self, player_input):
        system_prompt = (
            f"Du bist {self.name}, ein Charakter in einer klassischen englischen Kriminalgeschichte.\n"
            f"Rolle: {self.role}\n"
            f"Hintergrund: {self.background}\n"
            "Du gibst keine Hinweise darauf, dass du ein KI-Modell bist."
            "Gib keine Informationen preis, die ein Mörder nicht freiwillig sagen würde.\n\n"
        )

        history = "\n".join([f"Spieler: {h[0]}\n{self.name}: {h[1]}" for h in self.chat_history])
        full_prompt = f"{system_prompt}\n{history}\nSpieler: {player_input}\n{self.name}"
        return full_prompt
    


    def respond_to(self, player_input):
        prompt = self.build_prompt(player_input)
        response = query_llm(prompt)
        self.chat_history.append((player_input, response))
        return response