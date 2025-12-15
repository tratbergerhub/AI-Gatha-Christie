import React from "react";

// Wir empfangen jetzt title, introText und setting als Props
function IntroScreen({ onStart, title, introText, setting }) {
  const handleStart = () => {
    if (window.playSound) window.playSound.buttonClick();
    onStart();
  };

  return (
    <div className="screen active">
      <div className="newspaper">
        <div className="newspaper-header">
          {/* Da wir nicht mehr immer in Sussex sind, machen wir den Titel generisch */}
          <h1 className="newspaper-title">DIE CHRONIK</h1>

          {/* Hier kommt das Setting hin (z.B. "Mars Station - 2050" oder "London - 1890") */}
          <p className="newspaper-date">{setting || "Lade Umgebung..."}</p>
        </div>

        <div className="newspaper-content">
          {/* Hier kommt der Titel der Story hin (z.B. "MORD IM U-BOOT") */}
          <h2 className="headline">
            {title ? title.toUpperCase() : "LADE FALLAKTE..."}
          </h2>

          {/* Hier kommt der lange Text vom LLM */}
          <p className="article">
            {introText ||
              "Verbindung zum Archiv wird hergestellt... Bitte warten Sie einen Moment."}
          </p>

          {/* Der Footer bleibt gleich, weil er generisch genug ist */}
          <p className="article-footer">
            Ihre scharfsinnigen Ermittlungsfähigkeiten sind gefragt, um die
            Wahrheit hinter dieser höchst mysteriösen Angelegenheit aufzudecken.
          </p>
        </div>

        <button
          className="btn-vintage"
          onClick={handleStart}
          // Button deaktivieren, solange keine Daten da sind
          disabled={!title}
          style={{
            opacity: title ? 1 : 0.5,
            cursor: title ? "pointer" : "not-allowed",
          }}
        >
          {title ? "Ermittlung Beginnen" : "Lade..."}
        </button>
      </div>
    </div>
  );
}

export default IntroScreen;
