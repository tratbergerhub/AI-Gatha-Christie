import React from 'react';

function IntroScreen({ onStart }) {
  const handleStart = () => {
    if (window.playSound) window.playSound.buttonClick();
    onStart();
  };

  return (
    <div className="screen active">
      <div className="newspaper">
        <div className="newspaper-header">
          <h1 className="newspaper-title">DIE SUSSEX CHRONIK</h1>
          <p className="newspaper-date">Sussex, England - Herbst 1932</p>
        </div>
        <div className="newspaper-content">
          <h2 className="headline">TRAGÖDIE BEI ASHFORD MANOR</h2>
          <p className="article">
            Lord Ashford wurde gestern Abend tot im Salon seines Anwesens aufgefunden.
            Die Umstände sind unklar, und die örtliche Polizei hat die Unterstützung
            eines erfahrenen Detektivs angefordert, um das Hauspersonal und die
            Familienmitglieder zu befragen.
          </p>
          <p className="article">
            Als ermittelnder Detektiv müssen Sie drei Personen befragen, die in der
            Tatnacht auf dem Anwesen anwesend waren: James Whitmore (der Butler),
            Margaret Greenfield (die Gärtnerin) und Lady Eleanor Ashford (die Witwe).
          </p>
          <p className="article-footer">
            Ihre scharfsinnigen Ermittlungsfähigkeiten sind gefragt, um die Wahrheit
            hinter dieser höchst mysteriösen Angelegenheit aufzudecken.
          </p>
        </div>
        <button className="btn-vintage" onClick={handleStart}>
          Ermittlung Beginnen
        </button>
      </div>
    </div>
  );
}

export default IntroScreen;
