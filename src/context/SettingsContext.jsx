import { createContext, useContext, useState } from 'react';
import settingsData from '../data/settings.json';

const SettingsContext = createContext(null);

export const DEMO_SETTINGS = settingsData;

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(settingsData);

  const refreshSettings = () => {
    setSettings(settingsData);
  };

  return (
    <SettingsContext.Provider
      value={{ settings, loading: false, error: null, refreshSettings, setSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
