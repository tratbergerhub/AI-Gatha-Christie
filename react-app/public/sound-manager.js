// Sound Manager - 1930s Detective Noir Theme
// Manages all audio for the game with vintage atmosphere

const SoundManager = {
    // Audio objects storage
    sounds: {},

    // Volume settings
    volume: {
        master: 0.7,
        sfx: 0.5,
        music: 0.3,
        ambient: 0.2,
        muted: false
    },

    // Currently playing ambient sounds
    ambient: {
        music: null,
        rain: null,
        clock: null
    },

    /**
     * Initialize the sound system
     */
    init() {
        console.log('[SoundManager] Initializing...');

        // Load settings from localStorage
        this.loadSettings();

        // Preload critical sounds
        this.preloadSounds();

        console.log('[SoundManager] Ready!');
    },

    /**
     * Preload critical sound effects
     */
    preloadSounds() {
        // Priority 1 - Must have sounds
        const criticalSounds = [
            { name: 'button-click', path: '/audio/button-click.mp3', category: 'sfx' },
            { name: 'character-select', path: '/audio/character-select.mp3', category: 'sfx' },
            { name: 'clue-found', path: '/audio/clue-found.mp3', category: 'sfx' },
            { name: 'send-message', path: '/audio/send-message.mp3', category: 'sfx' },
            { name: 'menu-open', path: '/audio/menu-open.mp3', category: 'sfx' },
            { name: 'door-open', path: '/audio/door-open.mp3', category: 'sfx' },
            { name: 'ambient-jazz', path: '/audio/ambient-jazz.mp3', category: 'music' }
        ];

        criticalSounds.forEach(sound => {
            this.load(sound.name, sound.path, sound.category);
        });
    },

    /**
     * Load a sound file
     */
    load(name, path, category = 'sfx') {
        try {
            const audio = new Audio(path);
            audio.preload = 'auto';

            // Handle loading errors gracefully
            audio.addEventListener('error', (e) => {
                console.warn(`[SoundManager] Failed to load ${name}: ${path}`);
            });

            this.sounds[name] = {
                audio: audio,
                category: category,
                loaded: false
            };

            audio.addEventListener('canplaythrough', () => {
                this.sounds[name].loaded = true;
                console.log(`[SoundManager] Loaded: ${name}`);
            });

        } catch (error) {
            console.error(`[SoundManager] Error loading ${name}:`, error);
        }
    },

    /**
     * Play a sound effect
     */
    play(name, forceRestart = true) {
        if (this.volume.muted) return;

        const sound = this.sounds[name];
        if (!sound) {
            console.warn(`[SoundManager] Sound not found: ${name}`);
            return;
        }

        try {
            const audio = sound.audio;

            // Restart if already playing
            if (forceRestart) {
                audio.currentTime = 0;
            }

            // Calculate volume based on category
            const categoryVolume = this.volume[sound.category] || 1;
            audio.volume = this.volume.master * categoryVolume;

            // Play
            const playPromise = audio.play();

            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn(`[SoundManager] Play failed for ${name}:`, error.message);
                });
            }

        } catch (error) {
            console.error(`[SoundManager] Error playing ${name}:`, error);
        }
    },

    /**
     * Play ambient sound (looping)
     */
    playAmbient(name, type = 'music') {
        if (this.volume.muted) return;

        const sound = this.sounds[name];
        if (!sound) {
            console.warn(`[SoundManager] Ambient sound not found: ${name}`);
            return;
        }

        // Stop existing ambient of this type
        if (this.ambient[type]) {
            this.stopAmbient(type);
        }

        try {
            const audio = sound.audio;
            audio.loop = true;

            // Calculate volume
            const categoryVolume = this.volume.ambient;
            audio.volume = this.volume.master * categoryVolume;

            audio.play().catch(error => {
                console.warn(`[SoundManager] Ambient play failed:`, error.message);
            });

            this.ambient[type] = audio;

        } catch (error) {
            console.error(`[SoundManager] Error playing ambient:`, error);
        }
    },

    /**
     * Stop a specific sound
     */
    stop(name) {
        const sound = this.sounds[name];
        if (sound && sound.audio) {
            sound.audio.pause();
            sound.audio.currentTime = 0;
        }
    },

    /**
     * Stop ambient sound
     */
    stopAmbient(type) {
        if (this.ambient[type]) {
            this.ambient[type].pause();
            this.ambient[type].currentTime = 0;
            this.ambient[type] = null;
        }
    },

    /**
     * Stop all sounds
     */
    stopAll() {
        Object.keys(this.sounds).forEach(name => {
            this.stop(name);
        });
        Object.keys(this.ambient).forEach(type => {
            this.stopAmbient(type);
        });
    },

    /**
     * Set volume for a category
     */
    setVolume(category, volume) {
        if (category === 'master') {
            this.volume.master = Math.max(0, Math.min(1, volume));
        } else if (this.volume.hasOwnProperty(category)) {
            this.volume[category] = Math.max(0, Math.min(1, volume));
        }

        // Update ambient sounds volume
        Object.values(this.ambient).forEach(audio => {
            if (audio) {
                audio.volume = this.volume.master * this.volume.ambient;
            }
        });

        this.saveSettings();
    },

    /**
     * Toggle mute
     */
    toggleMute() {
        this.volume.muted = !this.volume.muted;

        if (this.volume.muted) {
            this.stopAll();
        }

        this.saveSettings();
        return this.volume.muted;
    },

    /**
     * Save settings to localStorage
     */
    saveSettings() {
        try {
            localStorage.setItem('soundSettings', JSON.stringify(this.volume));
            console.log('[SoundManager] Settings saved');
        } catch (error) {
            console.error('[SoundManager] Failed to save settings:', error);
        }
    },

    /**
     * Load settings from localStorage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('soundSettings');
            if (saved) {
                const settings = JSON.parse(saved);
                Object.assign(this.volume, settings);
                console.log('[SoundManager] Settings loaded:', this.volume);
            }
        } catch (error) {
            console.error('[SoundManager] Failed to load settings:', error);
        }
    },

    /**
     * Utility: Convert percentage to volume (0-1)
     */
    percentToVolume(percent) {
        return Math.max(0, Math.min(100, percent)) / 100;
    },

    /**
     * Utility: Convert volume to percentage
     */
    volumeToPercent(volume) {
        return Math.round(volume * 100);
    }
};

// Quick access functions for common sounds
const playSound = {
    buttonClick: () => SoundManager.play('button-click'),
    characterSelect: () => SoundManager.play('character-select'),
    clueFound: () => SoundManager.play('clue-found'),
    sendMessage: () => SoundManager.play('send-message'),
    menuOpen: () => SoundManager.play('menu-open'),
    doorOpen: () => SoundManager.play('door-open'),
    menuClose: () => SoundManager.play('menu-close'),
    error: () => SoundManager.play('error'),
    confirm: () => SoundManager.play('confirm')
};

// Make SoundManager globally available
window.SoundManager = SoundManager;
window.playSound = playSound;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        SoundManager.init();
    });
} else {
    SoundManager.init();
}
