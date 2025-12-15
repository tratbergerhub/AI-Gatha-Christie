class ConsistencyManager:
    @staticmethod
    def filter_response(response, story_state):
        """
        Schützt gegen Halluzinationen:
        - Keine neuen Personen
        - Keine unbekannten Orte
        - Kurze defensive Antworten bei Unbekanntem
        """
        # Keine neuen Personen
        for word in response.split():
            if word.istitle() and "(" not in word:
                if all(word not in cast for cast in story_state.cast):
                    if word not in story_state.locations:
                        return "Das ist mir leider nicht bekannt, Sir/Madam."

        # Räume prüfen
        for loc in story_state.locations:
            if loc in response:
                return response

        # komplett unpassende Orte
        forbidden_locations = ["Keller", "Dachboden", "Garage", "Scheune"]
        if any(loc in response for loc in forbidden_locations):
            return "Dazu kann ich leider nichts sagen, Sir/Madam."

        return response
