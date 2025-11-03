// Game State
let currentCharacter = null;
let isProcessing = false;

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

// Start Investigation
function startInvestigation() {
    document.getElementById('intro-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    loadGameState();
}

// Select Character
function selectCharacter(characterId, event) {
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

    if (!clues || clues.length === 0) {
        cluesList.innerHTML = '<p class="no-clues">Noch keine Beweise gefunden...</p>';
        return;
    }

    cluesList.innerHTML = '';
    clues.forEach(clue => {
        const clueDiv = document.createElement('div');
        clueDiv.className = 'clue-item';
        clueDiv.textContent = clue;
        cluesList.appendChild(clueDiv);
    });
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('AI-Gatha Christie - Game Loaded');
});
