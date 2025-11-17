import { useState, useEffect } from 'react';

const STORAGE_KEY = 'prayer_wall_prayer_count';
const AUTH_DISMISSED_KEY = 'prayer_wall_auth_dismissed';
const AUTH_PROMPT_THRESHOLD = 3;

export function usePrayerCount() {
  const [prayerCount, setPrayerCount] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  });

  const [shouldPromptAuth, setShouldPromptAuth] = useState(() => {
    // Check if user has enough prayers AND hasn't dismissed the prompt
    const dismissed = localStorage.getItem(AUTH_DISMISSED_KEY) === 'true';
    const stored = localStorage.getItem(STORAGE_KEY);
    const count = stored ? parseInt(stored, 10) : 0;
    return count >= AUTH_PROMPT_THRESHOLD && !dismissed;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, prayerCount.toString());
  }, [prayerCount]);

  const incrementPrayerCount = () => {
    const newCount = prayerCount + 1;
    setPrayerCount(newCount);

    // Trigger auth prompt after 3rd prayer (if not dismissed)
    const dismissed = localStorage.getItem(AUTH_DISMISSED_KEY) === 'true';
    if (newCount >= AUTH_PROMPT_THRESHOLD && !dismissed) {
      setShouldPromptAuth(true);
    }

    return newCount;
  };

  const dismissAuthPrompt = () => {
    setShouldPromptAuth(false);
    localStorage.setItem(AUTH_DISMISSED_KEY, 'true');
  };

  const resetPrayerCount = () => {
    setPrayerCount(0);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_DISMISSED_KEY);
  };

  return {
    prayerCount,
    incrementPrayerCount,
    shouldPromptAuth,
    dismissAuthPrompt,
    resetPrayerCount
  };
}
