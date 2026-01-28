import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import ThemePreview from './ThemePreview';

function SettingsScreen({ onBack, settings, onSettingsChange }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [volumeSfx, setVolumeSfx] = useState(50);
  const [volumeMusic, setVolumeMusic] = useState(30);
  const [ambientMusicPlaying, setAmbientMusicPlaying] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  // Load volume settings from SoundManager on mount
  useEffect(() => {
    if (window.SoundManager) {
      const sfxPercent = window.SoundManager.volumeToPercent(window.SoundManager.volume.sfx);
      const musicPercent = window.SoundManager.volumeToPercent(window.SoundManager.volume.music);
      setVolumeSfx(sfxPercent);
      setVolumeMusic(musicPercent);

      // Check if ambient music is playing
      setAmbientMusicPlaying(!!window.SoundManager.ambient.music);
    }
  }, []);

  const handleChange = (key, value) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const handleVolumeChange = (category, value) => {
    if (window.SoundManager) {
      const volume = window.SoundManager.percentToVolume(value);
      window.SoundManager.setVolume(category, volume);

      if (category === 'sfx') {
        setVolumeSfx(value);
      } else if (category === 'music') {
        setVolumeMusic(value);
      }
    }
  };

  const handleReset = async () => {
    const confirmed = window.confirm(
      'Bist du dir sicher, dass du den Spielstand zurücksetzen möchtest?\n\n' +
      'Dies löscht alle gesammelten Beweise und setzt das Spiel zurück.'
    );

    if (!confirmed) return;

    try {
      await api.reset();
      alert('Spielstand wurde zurückgesetzt!');
      if (window.playSound) window.playSound.buttonClick();
      onBack();
    } catch (error) {
      console.error('Error resetting game:', error);
      alert('Fehler beim Zurücksetzen: ' + error.message);
    }
  };

  const handleBack = () => {
    if (window.playSound) window.playSound.buttonClick();
    onBack();
  };

  const toggleAmbientMusic = () => {
    if (window.SoundManager) {
      if (ambientMusicPlaying) {
        window.SoundManager.stopAmbient('music');
        setAmbientMusicPlaying(false);
      } else {
        window.SoundManager.playAmbient('ambient-jazz', 'music');
        setAmbientMusicPlaying(true);
      }
    }
  };

  return (
    <div className="screen active">
      <div className="settings-panel">
        <h2 className="panel-header">⚙️ Einstellungen</h2>

        <div className="settings-content">
          {/* Theme Preview Section */}
          <ThemePreview />

          <div className="setting-item">
            <label htmlFor="text-speed">Textgeschwindigkeit</label>
            <select
              id="text-speed"
              value={localSettings.textSpeed}
              onChange={(e) => handleChange('textSpeed', e.target.value)}
            >
              <option value="instant">Sofort</option>
              <option value="fast">Schnell</option>
              <option value="normal">Normal</option>
              <option value="slow">Langsam</option>
            </select>
          </div>

          <div className="setting-item">
            <label htmlFor="font-size">Schriftgröße</label>
            <select
              id="font-size"
              value={localSettings.fontSize}
              onChange={(e) => handleChange('fontSize', e.target.value)}
            >
              <option value="small">Klein</option>
              <option value="normal">Normal</option>
              <option value="large">Groß</option>
              <option value="xlarge">Sehr Groß</option>
            </select>
          </div>

          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={localSettings.autoScroll}
                onChange={(e) => handleChange('autoScroll', e.target.checked)}
              />
              Auto-Scroll bei neuen Nachrichten
            </label>
          </div>

          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={localSettings.showHints}
                onChange={(e) => handleChange('showHints', e.target.checked)}
              />
              Hinweise anzeigen
            </label>
          </div>

          <div className="setting-item">
            <label htmlFor="volume-sfx">🔊 Soundeffekte (Lautstärke)</label>
            <input
              type="range"
              id="volume-sfx"
              min="0"
              max="100"
              value={volumeSfx}
              onChange={(e) => handleVolumeChange('sfx', parseInt(e.target.value))}
            />
            <span>{volumeSfx}%</span>
          </div>

          <div className="setting-item">
            <label htmlFor="volume-music">🎵 Musik (Lautstärke)</label>
            <input
              type="range"
              id="volume-music"
              min="0"
              max="100"
              value={volumeMusic}
              onChange={(e) => handleVolumeChange('music', parseInt(e.target.value))}
            />
            <span>{volumeMusic}%</span>
          </div>

          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={ambientMusicPlaying}
                onChange={toggleAmbientMusic}
              />
              Hintergrundmusik
            </label>
          </div>

          <div className="setting-item danger-zone">
            <button className="btn-danger" onClick={handleReset}>
              🗑️ Spielstand Zurücksetzen
            </button>
            <p className="warning-text">Achtung: Dies löscht alle gesammelten Beweise!</p>
          </div>
        </div>

        <button className="btn-vintage" onClick={handleBack}>Zurück zum Hauptmenü</button>
      </div>
    </div>
  );
}

export default SettingsScreen;
