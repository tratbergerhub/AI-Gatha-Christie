/**
 * Dynamic Theme Configuration for AI-Gatha Christie
 * Themes automatically adapt based on the story's time period
 */

export const themes = {
  // 1920s-1940s: Classic Detective Noir
  vintage: {
    name: "Vintage Detective (1920s-1940s)",
    period: ["1920", "1930", "1940"],
    fonts: {
      primary: "'Crimson Text', serif",
      accent: "'Special Elite', monospace"
    },
    colors: {
      // Sepia and aged paper tones
      primary: "#3d2817",           // sepia-dark
      secondary: "#6b4423",         // sepia-medium
      accent: "#d4af37",            // gold-accent
      background: "#6b4423",        // sepia gradient
      backgroundSecondary: "#3d2817",
      paper: "#f4e8d0",             // aged paper
      text: "#1a1a1a",              // ink black
      textLight: "#faf7f2",         // aged white
      highlight: "#8b2e2e",         // red stamp
      border: "#6b4423"
    },
    style: {
      borderStyle: "2px solid",
      borderRadius: "8px",
      boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5)",
      textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
      paperTexture: true
    },
    icons: {
      detective: "🔍",
      clue: "📌",
      case: "📋",
      suspect: "👤"
    }
  },

  // 1950s-1960s: Mid-Century Modern
  midcentury: {
    name: "Mid-Century Mystery (1950s-1960s)",
    period: ["1950", "1960"],
    fonts: {
      primary: "'Courier Prime', monospace",
      accent: "'Bebas Neue', sans-serif"
    },
    colors: {
      // Atomic age colors: teal, orange, and cream
      primary: "#2c5f5d",           // deep teal
      secondary: "#e07a5f",         // warm coral
      accent: "#f2cc8f",            // golden wheat
      background: "#2c5f5d",
      backgroundSecondary: "#1e4544",
      paper: "#f4f1de",             // cream
      text: "#1a1a1a",
      textLight: "#f4f1de",
      highlight: "#e07a5f",
      border: "#3d6a68"
    },
    style: {
      borderStyle: "3px solid",
      borderRadius: "4px",
      boxShadow: "4px 4px 0px rgba(0, 0, 0, 0.3)",
      textShadow: "none",
      paperTexture: false
    },
    icons: {
      detective: "🎯",
      clue: "📍",
      case: "📁",
      suspect: "👔"
    }
  },

  // 1970s-1980s: Retro Crime
  retro: {
    name: "Retro Crime (1970s-1980s)",
    period: ["1970", "1980"],
    fonts: {
      primary: "'IBM Plex Mono', monospace",
      accent: "'Righteous', cursive"
    },
    colors: {
      // Bold 70s/80s palette: browns, oranges, and mustard
      primary: "#6b4226",           // burnt sienna
      secondary: "#d4a574",         // tan
      accent: "#f4a261",            // sandy brown
      background: "#6b4226",
      backgroundSecondary: "#4a2c1a",
      paper: "#fdf6e3",             // warm white
      text: "#2b1810",
      textLight: "#fdf6e3",
      highlight: "#e76f51",         // burnt orange
      border: "#8b5a3c"
    },
    style: {
      borderStyle: "4px solid",
      borderRadius: "2px",
      boxShadow: "6px 6px 0px rgba(0, 0, 0, 0.4)",
      textShadow: "3px 3px 0px rgba(0, 0, 0, 0.3)",
      paperTexture: false
    },
    icons: {
      detective: "🕵️",
      clue: "🔦",
      case: "💼",
      suspect: "🕴️"
    }
  },

  // 1990s-2000s: Modern Crime
  modern: {
    name: "Modern Investigation (1990s-2000s)",
    period: ["1990", "2000"],
    fonts: {
      primary: "'Roboto', sans-serif",
      accent: "'Oswald', sans-serif"
    },
    colors: {
      // Cool modern tones: grays and blues
      primary: "#2d3748",           // slate gray
      secondary: "#4a5568",         // medium gray
      accent: "#2b6cb0",            // darker blue (readable on white)
      background: "#2d3748",
      backgroundSecondary: "#1a202c",
      paper: "#f7fafc",             // cool white
      text: "#1a1a1a",              // dark text for light backgrounds
      textLight: "#f7fafc",         // white for dark backgrounds
      highlight: "#c53030",         // darker red (readable)
      border: "#4a5568"
    },
    style: {
      borderStyle: "2px solid",
      borderRadius: "6px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
      textShadow: "none",
      paperTexture: false
    },
    icons: {
      detective: "🔬",
      clue: "🔍",
      case: "📊",
      suspect: "👨‍💼"
    }
  },

  // 2010s-2020s: Contemporary Digital
  contemporary: {
    name: "Contemporary Case (2010s-2020s)",
    period: ["2010", "2020"],
    fonts: {
      primary: "'Inter', sans-serif",
      accent: "'Space Grotesk', sans-serif"
    },
    colors: {
      // Clean modern design: dark mode inspired
      primary: "#1e293b",           // dark slate
      secondary: "#334155",         // slate
      accent: "#0891b2",            // darker cyan (readable on white)
      background: "#0f172a",        // very dark slate
      backgroundSecondary: "#1e293b",
      paper: "#f8fafc",             // light slate
      text: "#1a1a1a",              // dark text for light backgrounds
      textLight: "#f8fafc",         // white for dark backgrounds
      highlight: "#e11d48",         // darker rose (readable)
      border: "#475569"
    },
    style: {
      borderStyle: "1px solid",
      borderRadius: "12px",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      textShadow: "none",
      paperTexture: false
    },
    icons: {
      detective: "🎮",
      clue: "💡",
      case: "📱",
      suspect: "👤"
    }
  },

  // 2030s-2050s: Near Future Cyber
  nearfuture: {
    name: "Cyber Investigation (2030s-2050s)",
    period: ["2030", "2040", "2050"],
    fonts: {
      primary: "'Orbitron', sans-serif",
      accent: "'Exo 2', sans-serif"
    },
    colors: {
      // Cyberpunk neon aesthetics - lighter background
      primary: "#1a2744",           // lighter space blue
      secondary: "#2a3f5f",         // medium blue
      accent: "#00ffff",            // bright cyan neon
      background: "#1e3a5f",        // lighter blue background
      backgroundSecondary: "#152238",
      paper: "#2a3f5f",             // medium blue panel
      text: "#1a1a1a",              // dark text for light backgrounds
      textLight: "#f0f8ff",         // near white - readable on dark backgrounds
      highlight: "#ff00ff",         // magenta neon
      border: "#00d4d4"
    },
    style: {
      borderStyle: "2px solid",
      borderRadius: "0px",
      boxShadow: "0 0 20px rgba(0, 255, 255, 0.3), inset 0 0 20px rgba(0, 255, 255, 0.1)",
      textShadow: "0 0 10px rgba(0, 255, 255, 0.8)",
      paperTexture: false,
      glowEffect: true
    },
    icons: {
      detective: "🤖",
      clue: "⚡",
      case: "💾",
      suspect: "🧬"
    }
  },

  // 2060s-2100s: Far Future Sci-Fi
  scifi: {
    name: "Quantum Detective (2060s-2100s)",
    period: ["2060", "2070", "2080", "2090", "2100"],
    fonts: {
      primary: "'Rajdhani', sans-serif",
      accent: "'Audiowide', cursive"
    },
    colors: {
      // Holographic sci-fi theme - lighter background
      primary: "#2e1065",           // lighter purple
      secondary: "#4c1d95",         // medium purple
      accent: "#c4b5fd",            // light purple (readable)
      background: "#3b1d8f",        // lighter purple background
      backgroundSecondary: "#2e1065",
      paper: "#4c1d95",             // medium purple panel
      text: "#1a1a1a",              // dark text for light backgrounds
      textLight: "#f5f5f5",         // near white - readable on dark backgrounds
      highlight: "#a78bfa",         // brighter indigo accent
      border: "#8b5cf6"
    },
    style: {
      borderStyle: "2px solid",
      borderRadius: "16px",
      boxShadow: "0 0 30px rgba(167, 139, 250, 0.4), inset 0 0 30px rgba(167, 139, 250, 0.1)",
      textShadow: "0 0 15px rgba(167, 139, 250, 0.9)",
      paperTexture: false,
      glowEffect: true,
      holographic: true
    },
    icons: {
      detective: "🛸",
      clue: "✨",
      case: "🔮",
      suspect: "👽"
    }
  }
};

/**
 * Determines which theme to use based on the story year
 * @param {string|number} year - The year from the story metadata
 * @returns {object} - The matching theme configuration
 */
export function getThemeFromYear(year) {
  if (!year) return themes.vintage; // Default to vintage

  // Convert to string and extract first 4 digits (handles formats like "1930er", "2045", etc.)
  const yearStr = String(year);
  const yearMatch = yearStr.match(/\d{4}/);

  if (!yearMatch) return themes.vintage;

  const yearNum = parseInt(yearMatch[0]);

  // Find matching theme based on year range
  for (const theme of Object.values(themes)) {
    for (const periodYear of theme.period) {
      const periodNum = parseInt(periodYear);
      const decadeStart = Math.floor(periodNum / 10) * 10;
      const decadeEnd = decadeStart + 9;

      if (yearNum >= decadeStart && yearNum <= decadeEnd) {
        return theme;
      }
    }
  }

  // Fallback logic based on year ranges
  if (yearNum < 1950) return themes.vintage;
  if (yearNum < 1970) return themes.midcentury;
  if (yearNum < 1990) return themes.retro;
  if (yearNum < 2010) return themes.modern;
  if (yearNum < 2030) return themes.contemporary;
  if (yearNum < 2060) return themes.nearfuture;
  return themes.scifi;
}

/**
 * Applies theme CSS variables to the document root
 * @param {object} theme - The theme configuration object
 */
export function applyTheme(theme) {
  const root = document.documentElement;

  // Apply color variables
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${key}`, value);
  });

  // Apply font variables
  root.style.setProperty('--font-primary', theme.fonts.primary);
  root.style.setProperty('--font-accent', theme.fonts.accent);

  // Apply style variables
  root.style.setProperty('--border-style', theme.style.borderStyle);
  root.style.setProperty('--border-radius', theme.style.borderRadius);
  root.style.setProperty('--box-shadow', theme.style.boxShadow);
  root.style.setProperty('--text-shadow', theme.style.textShadow || 'none');

  // Apply special effects
  root.setAttribute('data-paper-texture', theme.style.paperTexture || false);
  root.setAttribute('data-glow-effect', theme.style.glowEffect || false);
  root.setAttribute('data-holographic', theme.style.holographic || false);
}

// Default export
const themeConfig = { themes, getThemeFromYear, applyTheme };
export default themeConfig;
