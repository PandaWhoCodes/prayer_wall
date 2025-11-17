import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

/**
 * Determine if it's currently day or night based on time
 * Day: 6am - 6pm
 * Night: 6pm - 6am
 */
function getTimeBasedTheme() {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? 'day' : 'night';
}

export function ThemeProvider({ children }) {
  // mode: 'auto' | 'day' | 'night'
  // Default to 'day' instead of 'auto' to avoid distracting theme switches
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('theme-mode') || 'day';
  });

  // theme: 'day' | 'night' (the actual active theme)
  const [theme, setTheme] = useState(() => {
    if (mode === 'auto') {
      return getTimeBasedTheme();
    }
    return mode;
  });

  // Update theme when mode changes
  useEffect(() => {
    if (mode === 'auto') {
      setTheme(getTimeBasedTheme());
    } else {
      setTheme(mode);
    }

    // Persist mode preference
    localStorage.setItem('theme-mode', mode);
  }, [mode]);

  // Auto theme: Check time every minute to switch if needed
  useEffect(() => {
    if (mode !== 'auto') return;

    const interval = setInterval(() => {
      const newTheme = getTimeBasedTheme();
      if (newTheme !== theme) {
        setTheme(newTheme);
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [mode, theme]);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    // Add smooth transition class
    document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  }, [theme]);

  const value = {
    theme,      // Current active theme ('day' | 'night')
    mode,       // User preference ('auto' | 'day' | 'night')
    setMode,    // Function to change mode
    isDay: theme === 'day',
    isNight: theme === 'night',
    isAuto: mode === 'auto'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
