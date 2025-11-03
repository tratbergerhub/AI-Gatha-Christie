# AI-Gatha Christie

An interactive murder mystery game set in 1932 England, where you play as a detective investigating the death of Lord Ashford at the Ashford Manor. Interrogate suspects, gather evidence, and solve the mystery using AI-powered character conversations.

![Vintage Detective Game](https://img.shields.io/badge/Era-1932-sepia)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green)

## Features

- **AI-Powered Characters**: Interrogate three unique characters (Butler, Gardener, and Lady of the house), each with their own personality, secrets, and knowledge
- **Vintage 1930s UI**: Immersive web interface with art deco styling, newspaper aesthetics, and period-appropriate design
- **Dynamic Conversations**: Natural language processing allows you to ask any question - characters respond based on their background and what they know
- **Evidence Tracking**: Collect clues throughout your investigation displayed in a detective's evidence board
- **Atmospheric Experience**: Typewriter fonts, sepia tones, and vintage design create an authentic detective noir atmosphere

## The Mystery

Lord Ashford has been found dead in the salon of his estate. Three individuals were present on the night of the incident:

- **James Whitmore** - The loyal butler who has served the family for over twenty years
- **Margaret Greenfield** - The gardener who was working late in the greenhouse
- **Lady Eleanor Ashford** - The widow with a complicated relationship with her late husband

Each character has their own perspective on the events of that fateful night. Can you uncover the truth?

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

### Setup

1. Clone the repository:
```bash
git clone https://git.nwt.fhstp.ac.at/ds231015/ai-gatha-christie.git
cd ai-gatha-christie
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up your LLM API token (optional - uses default):
```bash
# On Windows
set LLM_TOKEN=your_token_here

# On Linux/Mac
export LLM_TOKEN=your_token_here
```

## Usage

### Web Interface (Recommended)

1. Start the Flask server:
```bash
python app.py
```

2. Open your browser and navigate to:
```
http://localhost:5000
```

3. Click "Begin Investigation" and start interrogating suspects!

### Command Line Interface

If you prefer the original CLI experience:

```bash
python main.py
```

Then follow the prompts to select characters and ask questions.

## Project Structure

```
ai-gatha-christie/
├── app.py                 # Flask web application
├── main.py               # Command-line interface
├── character.py          # Character class and conversation logic
├── storyState.py        # Game state management
├── llm_connector.py     # LLM API integration
├── requirements.txt     # Python dependencies
├── templates/
│   └── index.html       # Main web interface
└── static/
    ├── css/
    │   └── style.css    # Vintage detective styling
    └── js/
        └── game.js      # Interactive chat functionality
```

## How to Play

1. **Read the Introduction**: Learn about the murder at Ashford Manor
2. **Select a Character**: Choose who you want to interrogate
3. **Ask Questions**: Type your questions naturally - ask about their whereabouts, what they saw, their relationships, etc.
4. **Gather Evidence**: Pay attention to their responses and watch for clues
5. **Switch Between Characters**: Interview all three suspects to piece together the full story
6. **Solve the Mystery**: Use the evidence you've collected to determine what really happened

## Tips for Detectives

- Ask specific questions about the night of the murder
- Pay attention to inconsistencies between different characters' stories
- Ask about relationships between characters
- Inquire about specific locations (salon, kitchen, greenhouse, garden)
- Look for mentioned clues (window, letter, footprints, etc.)
- Characters may be evasive or protective - press them on suspicious points

## Technology Stack

- **Backend**: Python 3.8+, Flask 3.0.0
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **AI**: Custom LLM integration via API
- **Design**: Vintage 1930s aesthetic with responsive layout

## Configuration

The LLM connector can be configured in [llm_connector.py](llm_connector.py:4-10):

- `BASE`: API endpoint URL
- `TOKEN`: Authentication token (can be set via environment variable)
- `MODEL`: The LLM model to use

## Development

### Adding New Characters

1. Create a character prompt in [app.py](app.py) or [main.py](main.py)
2. Add the character to the characters dictionary
3. Update the UI in [index.html](templates/index.html) to include the new character card
4. Add character info to [game.js](static/js/game.js)

### Customizing the Story

- Modify character backgrounds and personalities in the prompt strings
- Add new clues in [storyState.py](storyState.py:10-15)
- Change locations and settings in [storyState.py](storyState.py:7-9)

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Known Issues

- Long conversations may slow down on older browsers
- Character portrait images are placeholders (letters)

## Future Enhancements

- [ ] Add actual character portrait images
- [ ] Multiple mystery scenarios
- [ ] Save/load game progress
- [ ] Accusation and solution validation system
- [ ] Sound effects and background music
- [ ] Multiple language support
- [ ] Mobile app version

## Contributing

This is a student project. If you'd like to contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a merge request

## Authors

Created as part of a Data Science project at FH St. Pölten.

## License

Educational project - see institution guidelines.

## Acknowledgments

- Inspired by Agatha Christie's murder mystery novels
- Art Deco and 1930s detective noir aesthetics
- LLM technology for dynamic character interactions
