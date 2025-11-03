# AI-Gatha Christie - React App

Eine React-Version des interaktiven Krimispiels "AI-Gatha Christie".

## Installation

1. Installieren Sie die Abhängigkeiten:
```bash
cd react-app
npm install
```

## Entwicklung

### 1. Backend (Flask) starten

Öffnen Sie ein Terminal und starten Sie den Flask-Server:

```bash
cd E:\Projekt\ai-gatha-christie
python app.py
```

Der Flask-Server läuft auf: `http://localhost:5000`

### 2. Frontend (React) starten

Öffnen Sie ein **neues** Terminal und starten Sie die React-App:

```bash
cd E:\Projekt\ai-gatha-christie\react-app
npm start
```

Die React-App öffnet sich automatisch im Browser auf: `http://localhost:3000`

## Projekt-Struktur

```
react-app/
├── public/
│   └── index.html          # HTML-Template
├── src/
│   ├── components/
│   │   ├── IntroScreen.js  # Intro-Bildschirm (Zeitung)
│   │   ├── GameScreen.js   # Hauptspiel-Bildschirm
│   │   ├── CharacterCard.js # Charakterkarte
│   │   ├── Chat.js         # Chat-Komponente
│   │   ├── ChatMessage.js  # Chat-Nachricht
│   │   └── EvidenceBoard.js # Beweise-Tafel
│   ├── services/
│   │   └── api.js          # API-Service für Backend
│   ├── App.js              # Haupt-App-Komponente
│   ├── App.css             # Styles (vintage 1930er Theme)
│   ├── index.js            # React Entry Point
│   └── index.css           # Basis-Styles
└── package.json            # NPM-Konfiguration
```

## Features

- **React Hooks**: State Management mit useState und useEffect
- **Komponentenbasiert**: Modulare Komponenten für bessere Wartbarkeit
- **API Integration**: Kommunikation mit dem Flask-Backend via Fetch API
- **Vintage Design**: Das gleiche 1930er Detective Theme
- **Responsive**: Funktioniert auf Desktop und Tablet

## Unterschiede zur Original-Version

### Vorteile der React-Version:
- ✅ Komponentenbasierte Architektur (einfacher zu warten)
- ✅ State Management mit React Hooks
- ✅ Automatisches Re-Rendering bei State-Änderungen
- ✅ Bessere Performance durch Virtual DOM
- ✅ Hot-Reloading während der Entwicklung
- ✅ Einfacher zu erweitern und zu testen

### Original-Version (Vanilla JS):
- Einfacher zu deployen (nur statische Dateien)
- Keine Build-Schritte nötig
- Kleinere Dateigröße

## Build für Produktion

Um eine optimierte Production-Build zu erstellen:

```bash
npm run build
```

Die fertige App befindet sich dann im `build/` Ordner.

## Proxy-Konfiguration

Die React-App ist so konfiguriert, dass alle API-Anfragen an `http://localhost:5000` (Flask-Backend) weitergeleitet werden. Dies wird in der `package.json` definiert:

```json
"proxy": "http://localhost:5000"
```

## Troubleshooting

### Problem: "Cannot find module 'react'"
**Lösung**: Führen Sie `npm install` aus

### Problem: "Port 3000 is already in use"
**Lösung**: Stoppen Sie andere React-Apps oder verwenden Sie einen anderen Port:
```bash
PORT=3001 npm start
```

### Problem: API-Fehler
**Lösung**: Stellen Sie sicher, dass der Flask-Server läuft (`python app.py`)
