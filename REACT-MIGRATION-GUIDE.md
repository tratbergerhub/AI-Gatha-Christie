# React Migration Guide

## Übersicht

Ihr AI-Gatha Christie Projekt wurde erfolgreich in eine React-Anwendung konvertiert!

## Was wurde erstellt?

### 📁 Verzeichnisstruktur

```
E:\Projekt\ai-gatha-christie\
├── app.py                      # Flask Backend (unverändert)
├── character.py                # Character-Klasse (unverändert)
├── storyState.py               # Game State (unverändert)
├── llm_connector.py            # LLM API (unverändert)
├── start-fullstack.bat         # ⭐ NEU: Startet beide Server
├── templates/                  # Original HTML (weiterhin funktionsfähig)
├── static/                     # Original CSS/JS (weiterhin funktionsfähig)
└── react-app/                  # ⭐ NEU: React-Version
    ├── package.json            # NPM-Konfiguration
    ├── start-dev.bat           # React Dev-Server starten
    ├── public/
    │   └── index.html
    └── src/
        ├── components/         # React-Komponenten
        │   ├── IntroScreen.js
        │   ├── GameScreen.js
        │   ├── CharacterCard.js
        │   ├── Chat.js
        │   ├── ChatMessage.js
        │   └── EvidenceBoard.js
        ├── services/
        │   └── api.js          # Backend-Kommunikation
        ├── App.js              # Haupt-App mit State Management
        ├── App.css             # Vintage 1930er Styling
        ├── index.js            # React Entry Point
        └── index.css
```

## 🚀 Schnellstart

### Option 1: Beide Server gleichzeitig starten (Empfohlen)

Doppelklicken Sie auf:
```
E:\Projekt\ai-gatha-christie\start-fullstack.bat
```

Dies startet automatisch:
- Flask Backend auf `http://localhost:5000`
- React Frontend auf `http://localhost:3000`

### Option 2: Manuell starten

#### Terminal 1 - Backend:
```bash
cd E:\Projekt\ai-gatha-christie
python app.py
```

#### Terminal 2 - Frontend:
```bash
cd E:\Projekt\ai-gatha-christie\react-app
npm install    # Nur beim ersten Mal
npm start
```

## 📦 Erstmalige Installation

Beim ersten Mal müssen Sie die React-Abhängigkeiten installieren:

```bash
cd E:\Projekt\ai-gatha-christie\react-app
npm install
```

Dies kann 2-5 Minuten dauern.

## 🎯 Architektur-Übersicht

### Backend (Flask)
- **Port**: 5000
- **Zweck**: API-Endpunkte, LLM-Integration, Session-Management
- **Unverändert**: Das gesamte Backend funktioniert wie zuvor

### Frontend (React)
- **Port**: 3000 (Entwicklung)
- **Zweck**: Benutzeroberfläche
- **Vorteile**: Komponentenbasiert, bessere Performance, einfacher zu warten

## 🆚 Unterschiede: Original vs React

### Original-Version (templates/static)
```
Browser → Flask → Templates (Jinja2) → HTML
         ↓
    JavaScript aktualisiert DOM direkt
```

**Vorteile:**
- Einfacher zu deployen
- Eine Server-Instanz reicht
- Keine Build-Schritte

### React-Version (react-app)
```
Browser → React (Port 3000) → API-Calls → Flask (Port 5000)
         ↓
    React aktualisiert Virtual DOM → Real DOM
```

**Vorteile:**
- Komponentenbasiert (wiederverwendbar)
- State Management mit Hooks
- Virtual DOM = bessere Performance
- Hot Reloading (keine Browser-Refresh nötig)
- TypeScript-fähig (bei Bedarf)
- Einfacher zu testen

## 🔧 Komponenten-Übersicht

### 1. **App.js** - Haupt-Komponente
- State Management (useState, useEffect)
- Koordiniert alle anderen Komponenten
- Kommuniziert mit Backend-API

### 2. **IntroScreen.js** - Intro-Bildschirm
- Zeigt die Zeitungs-Intro
- Button "Ermittlung Beginnen"

### 3. **GameScreen.js** - Hauptspiel
- Layout: Linke Spalte + Rechte Spalte
- Koordiniert Charakter-Auswahl und Chat

### 4. **CharacterCard.js** - Charakter-Karte
- Zeigt Charakterinfo (Name, Rolle, Portrait)
- Wird beim Klick aktiv

### 5. **Chat.js** - Chat-Interface
- Input-Feld für Fragen
- Zeigt Chat-Verlauf
- Typing-Indikator während LLM antwortet

### 6. **ChatMessage.js** - Einzelne Nachricht
- Unterscheidet zwischen Spieler und Charakter
- Styling je nach Sender

### 7. **EvidenceBoard.js** - Beweise-Tafel
- Zeigt gesammelte Hinweise
- Aktualisiert sich automatisch

### 8. **api.js** - API Service
- `sendMessage()` - Sendet Nachricht an Backend
- `getState()` - Lädt aktuellen Spielstand
- `reset()` - Setzt Spiel zurück

## 💡 Entwickler-Tipps

### Hot Reloading
Änderungen an React-Dateien werden automatisch im Browser aktualisiert!

### React Developer Tools
Installieren Sie die Browser-Extension für besseres Debugging:
- Chrome: https://chrome.google.com/webstore (suche: "React Developer Tools")
- Firefox: https://addons.mozilla.org/firefox/ (suche: "React Developer Tools")

### Console Logging
Öffnen Sie die Browser-Konsole (F12) für Debug-Ausgaben:
- `[DEBUG]` - API-Aufrufe
- `[ERROR]` - Fehler

### State beobachten
```javascript
// In App.js
console.log('Current State:', {
  currentCharacter,
  messages,
  clues
});
```

## 🎨 Styling anpassen

Das gesamte Styling befindet sich in:
```
react-app/src/App.css
```

Dies ist das gleiche CSS wie in der Original-Version, funktioniert aber mit React-Komponenten.

## 🚢 Production Build

Für die Produktion:

```bash
cd react-app
npm run build
```

Dies erstellt einen `build/` Ordner mit optimierten Dateien.

### Production mit Flask ausliefern

Option 1: Flask serviert React Build
```python
# In app.py
from flask import send_from_directory

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')
```

Option 2: Separate Hosting
- React: Netlify, Vercel, GitHub Pages
- Flask: Heroku, PythonAnywhere, DigitalOcean

## ❓ Troubleshooting

### Problem: "npm: command not found"
**Lösung**: Node.js ist nicht installiert
```
Download: https://nodejs.org/
```

### Problem: Port 3000 already in use
**Lösung**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Oder anderen Port verwenden
set PORT=3001 && npm start
```

### Problem: API-Fehler "Failed to fetch"
**Lösung**: Flask-Server läuft nicht
```bash
cd E:\Projekt\ai-gatha-christie
python app.py
```

### Problem: React lädt nicht
**Lösung**: Dependencies installieren
```bash
cd react-app
npm install
```

### Problem: CORS-Fehler
**Lösung**: Proxy in package.json sollte gesetzt sein:
```json
"proxy": "http://localhost:5000"
```

## 📚 Weitere Ressourcen

- React Dokumentation: https://react.dev/
- React Hooks: https://react.dev/reference/react
- Create React App: https://create-react-app.dev/

## 🎓 Nächste Schritte

1. ✅ Beide Server starten
2. ✅ Im Browser testen (http://localhost:3000)
3. 📖 Code in `src/App.js` anschauen
4. 🎨 CSS in `src/App.css` anpassen
5. 🔧 Neue Features in Komponenten hinzufügen

## 🤝 Beide Versionen behalten

Die Original-Version bleibt funktionsfähig!

- **Original**: http://localhost:5000
- **React**: http://localhost:3000

Sie können beide parallel verwenden und vergleichen.

---

Viel Erfolg mit Ihrer React-App! 🎉