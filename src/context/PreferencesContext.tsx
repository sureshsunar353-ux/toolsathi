import React, { createContext, useContext } from 'react';
import { ToolId } from '../registry/tools';
import { ThemeMode, useTheme } from '../hooks/useTheme';
import { useToolPreferences } from '../hooks/useToolPreferences';

interface PreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  favorites: ToolId[];
  recentIds: ToolId[];
  toggleFavorite: (id: ToolId) => void;
  isFavorite: (id: ToolId) => boolean;
  recordRecent: (id: ToolId) => void;
  clearRecent: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { favorites, recentIds, toggleFavorite, isFavorite, recordRecent, clearRecent } =
    useToolPreferences();

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        favorites,
        recentIds,
        toggleFavorite,
        isFavorite,
        recordRecent,
        clearRecent,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
