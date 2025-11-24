CLUE_KEYWORDS = {
    "fenster": "Offenes Fenster im Salon",
    "brieföffner": "Blutiger Brieföffner",
    "blutiger brieföffner": "Blutiger Brieföffner",
    "spuren im garten": "Fußspuren im Garten",
    "liebesbrief": "Zerrissener Liebesbrief",
    "zerrissener liebesbrief": "Zerrissener Liebesbrief",

    "salon": "Salon",
    "küche": "Küche",
    "bibliothek": "Bibliothek",
    "gewächshaus": "Gewächshaus",
    "garten": "Garten",
    "gästezimmer": "Gästezimmer"
}

def detect_clues(text: str):
    text = text.lower()
    found = []
    for key, clue in CLUE_KEYWORDS.items():
        if key in text:
            found.append(clue)
    return found
