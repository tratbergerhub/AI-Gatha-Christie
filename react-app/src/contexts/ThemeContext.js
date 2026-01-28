import React, { createContext, useContext, useState, useEffect } from 'react';
import { getThemeFromYear, applyTheme, themes } from '../themes/themeConfig';

const ThemeContext = createContext();

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState(themes.vintage);
  const [storyYear, setStoryYear] = useState(null);

  /**
   * Updates the theme based on the story year
   */
  const updateThemeFromYear = (year) => {
    console.log('Updating theme from year:', year);
    const newTheme = getThemeFromYear(year);
    setCurrentTheme(newTheme);
    setStoryYear(year);
    applyTheme(newTheme);
  };

  /**
   * Manually set a specific theme (for testing or user preference)
   */
  const setTheme = (themeName) => {
    const theme = themes[themeName];
    if (theme) {
      setCurrentTheme(theme);
      applyTheme(theme);
    } else {
      console.warn(`Theme "${themeName}" not found`);
    }
  };

  /**
   * Apply the default theme on mount
   */
  useEffect(() => {
    applyTheme(currentTheme);
  }, []);

  const value = {
    currentTheme,
    storyYear,
    updateThemeFromYear,
    setTheme,
    availableThemes: Object.keys(themes),
    themes
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeContext;
