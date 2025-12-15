// Game State
let currentCharacter = null;
let isProcessing = false;
let gameSettings = {
    textSpeed: 'normal',
    fontSize: 'normal',
    autoScroll: true,
    showHints: true
};

// Character Information
const characterInfo = {
    james: {
        fullName: "James Whitmore",
        role: "Butler des Hauses"
    },
    margaret: {
        fullName: "Margaret Greenfield",
        role: "Gärtnerin"
    },
    eleanor: {
        fullName: "Lady Eleanor Ashford",
        role: "Hausherrin"
    }
};

// ========================================
// SCREEN NAVIGATION
// ========================================

function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show selected screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

function showStoryIntro() {
    playSound.menuOpen();
    showScreen('story-intro-screen');
}

function showInstructions() {
    playSound.menuOpen();
    showScreen('instructions-screen');
}

function showSettings() {
    playSound.menuOpen();
    showScreen('settings-screen');
    loadSettings();
}

function showCredits() {
    playSound.menuOpen();
    showScreen('credits-screen');
}

function returnToMainMenu() {
    playSound.buttonClick();
    showScreen('main-menu-screen');
}

function confirmReturnToMenu() {
    const hasClues = document.querySelectorAll('.clue-item').length > 0;

    if (hasClues) {
        const confirmed = confirm(
            'Möchten Sie wirklich zum Hauptmenü zurückkehren?\n\n' +
            'Ihr Fortschritt wird nicht gespeichert.\n' +
            'Sie können jederzeit ein neues Spiel starten.'
        );

        if (!confirmed) return;
    }

    returnToMainMenu();
}

function startInvestigation() {
    playSound.buttonClick();
    showScreen('game-screen');
    loadGameState();
}

// Select Character
function selectCharacter(characterId, event) {
    playSound.characterSelect();
    currentCharacter = characterId;

    // Update UI
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('active');
    });
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    // Update chat title
    const charInfo = characterInfo[characterId];
    document.getElementById('chat-title').textContent =
        `Verhör: ${charInfo.fullName}`;

    // Play door opening sound for character entrance
    playSound.doorOpen();

    // Clear chat and show welcome
    const chatContainer = document.getElementById('chat-container');
    chatContainer.innerHTML = `
        <div class="message message-character">
            <div class="message-content">
                <div class="message-label">${charInfo.fullName}</div>
                <div class="message-text">
                    ${getGreeting(characterId)}
                </div>
            </div>
        </div>
    `;

    // Show input area
    document.getElementById('chat-input-area').style.display = 'flex';
    document.getElementById('player-input').focus();
}

// Get character greeting
function getGreeting(characterId) {
    const greetings = {
        james: "Guten Tag, Sir/Madam. Ich stehe zu Ihrer Verfügung. Wie kann ich Ihnen bei Ihren Ermittlungen behilflich sein?",
        margaret: "Detektiv. Ich nehme an, Sie wollen mir ein paar Fragen stellen. Dann legen Sie mal los.",
        eleanor: "Detektiv. Ich vertraue darauf, dass Sie diese Untersuchung mit äußerster Diskretion durchführen werden. Was möchten Sie wissen?"
    };
    return greetings[characterId];
}

// Return to character selection
function returnToSelection() {
    currentCharacter = null;

    // Reset UI
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('active');
    });

    document.getElementById('chat-title').textContent = 'Wählen Sie eine Person für das Verhör';

    const chatContainer = document.getElementById('chat-container');
    chatContainer.innerHTML = `
        <div class="welcome-message">
            <p>Wählen Sie einen Verdächtigen oder Zeugen aus dem linken Bereich, um mit dem Verhör zu beginnen.</p>
            <p class="hint">Achten Sie genau auf die Antworten - sie könnten wichtige Beweise enthüllen.</p>
        </div>
    `;

    document.getElementById('chat-input-area').style.display = 'none';
    document.getElementById('player-input').value = '';
}

// Handle Enter key
function handleKeyPress(event) {
    if (event.key === 'Enter' && !isProcessing) {
        sendMessage();
    }
}

// Send Message
async function sendMessage() {
    if (isProcessing || !currentCharacter) return;

    const inputField = document.getElementById('player-input');
    const message = inputField.value.trim();

    if (!message) return;

    playSound.sendMessage();
    isProcessing = true;

    // Add player message to chat
    addMessage('player', message);

    // Clear input
    inputField.value = '';

    // Show typing indicator
    showTypingIndicator();

    // Disable input
    inputField.disabled = true;
    document.querySelector('.btn-send').disabled = true;

    try {
        console.log('[DEBUG] Sending message to server:', message);

        // Send to backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                character: currentCharacter,
                message: message
            })
        });

        console.log('[DEBUG] Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            console.error('[ERROR] Server error:', errorData);
            throw new Error(errorData.error || 'Network response was not ok');
        }

        const data = await response.json();
        console.log('[DEBUG] Received data:', data);

        // Remove typing indicator
        removeTypingIndicator();

        // Check if we have a response
        if (data.response) {
            // Add character response
            const charInfo = characterInfo[currentCharacter];
            addMessage('character', data.response, charInfo.fullName);
        } else {
            console.warn('[WARNING] No response in data');
            addMessage('character', 'Ich... ich scheine nichts zu sagen zu haben.', characterInfo[currentCharacter].fullName);
        }

        // Update clues
        updateClues(data.clues);

    } catch (error) {
        console.error('[ERROR] Exception:', error);
        removeTypingIndicator();
        addMessage('character', 'Ich... ich kann im Moment nicht antworten. Bitte versuchen Sie es erneut. (Fehler: ' + error.message + ')', 'System');
    } finally {
        isProcessing = false;
        inputField.disabled = false;
        document.querySelector('.btn-send').disabled = false;
        inputField.focus();
    }
}

// Add message to chat
function addMessage(sender, text, characterName = null) {
    const chatContainer = document.getElementById('chat-container');
    const messageDiv = document.createElement('div');

    if (sender === 'player') {
        messageDiv.className = 'message message-player';
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-label">Detektiv (Sie)</div>
                <div class="message-text">${escapeHtml(text)}</div>
            </div>
        `;
    } else {
        messageDiv.className = 'message message-character';
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-label">${characterName || 'Charakter'}</div>
                <div class="message-text">${escapeHtml(text)}</div>
            </div>
        `;
    }

    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const chatContainer = document.getElementById('chat-container');
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Update clues
function updateClues(clues) {
    const cluesList = document.getElementById('clues-list');
    const previousClueCount = cluesList.querySelectorAll('.clue-item').length;

    if (!clues || clues.length === 0) {
        cluesList.innerHTML = '<p class="no-clues">Noch keine Beweise gefunden...</p>';
        return;
    }

    // Check if new clue was added
    const hasNewClue = clues.length > previousClueCount;

    cluesList.innerHTML = '';
    clues.forEach(clue => {
        const clueDiv = document.createElement('div');
        clueDiv.className = 'clue-item';
        clueDiv.textContent = clue;
        cluesList.appendChild(clueDiv);
    });

    // Play sound if new clue discovered
    if (hasNewClue) {
        playSound.clueFound();
    }
}

// Load game state
async function loadGameState() {
    try {
        const response = await fetch('/api/state');
        const data = await response.json();
        updateClues(data.clues);
    } catch (error) {
        console.error('Error loading game state:', error);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// SETTINGS MANAGEMENT
// ========================================

function loadSettings() {
    // Load from localStorage
    const saved = localStorage.getItem('gameSettings');
    if (saved) {
        gameSettings = JSON.parse(saved);
    }

    // Apply to UI
    document.getElementById('text-speed').value = gameSettings.textSpeed;
    document.getElementById('font-size').value = gameSettings.fontSize;
    document.getElementById('auto-scroll').checked = gameSettings.autoScroll;
    document.getElementById('show-hints').checked = gameSettings.showHints;

    // Apply font size
    applyFontSize();

    // Load sound settings
    loadSoundSettings();
}

function saveSettings() {
    // Get values from UI
    gameSettings.textSpeed = document.getElementById('text-speed').value;
    gameSettings.fontSize = document.getElementById('font-size').value;
    gameSettings.autoScroll = document.getElementById('auto-scroll').checked;
    gameSettings.showHints = document.getElementById('show-hints').checked;

    // Save to localStorage
    localStorage.setItem('gameSettings', JSON.stringify(gameSettings));

    // Apply font size immediately
    applyFontSize();

    console.log('Settings saved:', gameSettings);
}

// Sound Settings Functions
function saveSoundSettings() {
    if (!window.SoundManager) return;

    // Get slider values
    const sfxSlider = document.getElementById('volume-sfx');
    const musicSlider = document.getElementById('volume-music');

    if (sfxSlider) {
        const sfxValue = parseInt(sfxSlider.value);
        const sfxVolume = SoundManager.percentToVolume(sfxValue);
        SoundManager.setVolume('sfx', sfxVolume);

        // Update display
        const sfxValueDisplay = document.getElementById('volume-sfx-value');
        if (sfxValueDisplay) {
            sfxValueDisplay.textContent = sfxValue + '%';
        }
    }

    if (musicSlider) {
        const musicValue = parseInt(musicSlider.value);
        const musicVolume = SoundManager.percentToVolume(musicValue);
        SoundManager.setVolume('music', musicVolume);

        // Update display
        const musicValueDisplay = document.getElementById('volume-music-value');
        if (musicValueDisplay) {
            musicValueDisplay.textContent = musicValue + '%';
        }
    }
}

function loadSoundSettings() {
    if (!window.SoundManager) return;

    // Get current volumes from SoundManager
    const sfxPercent = SoundManager.volumeToPercent(SoundManager.volume.sfx);
    const musicPercent = SoundManager.volumeToPercent(SoundManager.volume.music);

    // Update sliders
    const sfxSlider = document.getElementById('volume-sfx');
    const musicSlider = document.getElementById('volume-music');

    if (sfxSlider) {
        sfxSlider.value = sfxPercent;
        const sfxValueDisplay = document.getElementById('volume-sfx-value');
        if (sfxValueDisplay) {
            sfxValueDisplay.textContent = sfxPercent + '%';
        }
    }

    if (musicSlider) {
        musicSlider.value = musicPercent;
        const musicValueDisplay = document.getElementById('volume-music-value');
        if (musicValueDisplay) {
            musicValueDisplay.textContent = musicPercent + '%';
        }
    }
}

function applyFontSize() {
    const root = document.documentElement;
    switch (gameSettings.fontSize) {
        case 'small':
            root.style.fontSize = '14px';
            break;
        case 'large':
            root.style.fontSize = '18px';
            break;
        case 'xlarge':
            root.style.fontSize = '20px';
            break;
        default:
            root.style.fontSize = '16px';
    }
}

async function resetGame() {
    const confirmed = confirm(
        'Sind Sie sicher, dass Sie den Spielstand zurücksetzen möchten?\n\n' +
        'Dies löscht alle gesammelten Beweise und setzt das Spiel zurück.'
    );

    if (!confirmed) return;

    try {
        // Call reset API
        const response = await fetch('/api/reset', {
            method: 'POST'
        });

        if (response.ok) {
            // Clear local data
            updateClues([]);

            // Show success message
            alert('Spielstand wurde zurückgesetzt!');

            // Return to main menu
            returnToMainMenu();
        } else {
            throw new Error('Reset fehlgeschlagen');
        }
    } catch (error) {
        console.error('Error resetting game:', error);
        alert('Fehler beim Zurücksetzen: ' + error.message);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('AI-Gatha Christie - Game Loaded');

    // Load settings
    const saved = localStorage.getItem('gameSettings');
    if (saved) {
        gameSettings = JSON.parse(saved);
        applyFontSize();
    }
});
