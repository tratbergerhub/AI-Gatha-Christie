import { useTheme } from '../contexts/ThemeContext';

function ThemePreview() {
  const { currentTheme, setTheme, availableThemes, themes } = useTheme();

  return (
    <div className="setting-item">
      <label>Aktives Theme</label>
      <div style={{
        padding: '1rem',
        background: '#faf7f2',
        border: '2px solid var(--color-border)',
        borderRadius: 'var(--border-radius)',
        marginTop: '0.5rem'
      }}>
        <h3 style={{
          fontFamily: 'var(--font-accent)',
          color: '#1a1a1a',
          marginBottom: '0.5rem'
        }}>
          {currentTheme.name}
        </h3>
        <p style={{
          fontSize: '0.9rem',
          color: '#4a4a4a',
          marginBottom: '1rem'
        }}>
          Zeitperiode: {currentTheme.period.join(', ')}
        </p>

        {/* Color Palette Preview */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '1rem'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--color-primary)',
            border: '2px solid var(--color-border)',
            borderRadius: '4px',
            title: 'Primary'
          }}></div>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--color-secondary)',
            border: '2px solid var(--color-border)',
            borderRadius: '4px'
          }}></div>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--color-accent)',
            border: '2px solid var(--color-border)',
            borderRadius: '4px'
          }}></div>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--color-highlight)',
            border: '2px solid var(--color-border)',
            borderRadius: '4px'
          }}></div>
        </div>

        {/* Theme Icons */}
        <div style={{
          fontSize: '1.5rem',
          marginBottom: '1rem'
        }}>
          {currentTheme.icons.detective} {currentTheme.icons.clue} {currentTheme.icons.case} {currentTheme.icons.suspect}
        </div>

        {/* Manual Theme Selector (for testing) */}
        <details>
          <summary style={{
            cursor: 'pointer',
            color: '#4a4a4a',
            marginBottom: '0.5rem'
          }}>
            Theme manuell wechseln (Test)
          </summary>
          <select
            value={Object.keys(themes).find(key => themes[key] === currentTheme) || 'vintage'}
            onChange={(e) => setTheme(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              fontFamily: 'var(--font-primary)',
              background: '#ffffff',
              color: '#1a1a1a',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--border-radius)',
              cursor: 'pointer'
            }}
          >
            {availableThemes.map(themeName => (
              <option key={themeName} value={themeName}>
                {themes[themeName].name}
              </option>
            ))}
          </select>
          <p style={{
            fontSize: '0.8rem',
            fontStyle: 'italic',
            color: '#666666',
            marginTop: '0.5rem'
          }}>
            Hinweis: Das Theme wird automatisch basierend auf der Zeitperiode der Story gesetzt.
          </p>
        </details>
      </div>
    </div>
  );
}

export default ThemePreview;
