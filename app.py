from flask import Flask, render_template, request, jsonify, session
from character import Character
from storyState import StoryState
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)

# Character prompts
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
- Wenn du etwas nicht weißt, sag höflich: „Das ist mir leider nicht bekannt, Sir/Madam."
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
- Wenn unsicher: höflich abwinken („Das kann ich nicht mit Gewissheit sagen, Sir/Madam.")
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
- Wenn unsicher: höflich abwinken („Das kann ich nicht mit Gewissheit sagen, Sir/Madam.")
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
- Du bist NICHT die Täterin und würdest das niemals zugeben.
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

# Initialize game state
def init_game():
    story = StoryState()

    characters = {
        "james": Character(
            name="James Whitmore",
            role="Butler des Hauses",
            background=james_prompt
        ),
        "margaret": Character(
            name="Margaret Greenfield",
            role="Gärtnerin",
            background=margaret_prompt
        ),
        "eleanor": Character(
            name="Lady Eleanor Ashford",
            role="Hausherrin",
            background=lady_eleanor_prompt
        )
    }

    story.register_characters(characters)
    return story, characters


@app.route('/')
def index():
    # Initialize session if needed
    if 'initialized' not in session:
        session['initialized'] = True
        session['clues'] = []
        session['suspicions'] = {}
    return render_template('index.html')


@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        character_id = data.get('character')
        message = data.get('message')

        print(f"[DEBUG] Received chat request - Character: {character_id}, Message: {message}")

        if not character_id or not message:
            return jsonify({'error': 'Missing character or message'}), 400

        # Initialize game state
        story, characters = init_game()

        # Restore session state
        story.clues_found = session.get('clues', [])
        story.suspicions = session.get('suspicions', {})

        # Check for clue keywords
        if 'fenster' in message.lower():
            story.add_clue("Offenes Fenster im Salon")

        # Get character
        character = characters.get(character_id)
        if not character:
            return jsonify({'error': 'Invalid character'}), 400

        # Get response
        print(f"[DEBUG] Calling character.respond_to...")
        response = character.respond_to(message, story)
        print(f"[DEBUG] Got response: {response[:100] if response else 'None'}...")

        # Save session state
        session['clues'] = story.clues_found
        session['suspicions'] = story.suspicions

        result = {
            'response': response if response else "I apologize, but I seem to have lost my words momentarily.",
            'clues': story.clues_found,
            'suspicions': story.suspicions
        }

        print(f"[DEBUG] Sending response with {len(result['response'])} characters")
        return jsonify(result)

    except Exception as e:
        print(f"[ERROR] Exception in chat endpoint: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': f'Server error: {str(e)}',
            'response': 'I apologize, but I am having difficulty responding at the moment.'
        }), 500


@app.route('/api/state', methods=['GET'])
def get_state():
    return jsonify({
        'clues': session.get('clues', []),
        'suspicions': session.get('suspicions', {})
    })


@app.route('/api/reset', methods=['POST'])
def reset():
    session['clues'] = []
    session['suspicions'] = {}
    return jsonify({'status': 'reset'})


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
