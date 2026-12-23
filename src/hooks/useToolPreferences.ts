import { useCallback, useEffect, useState } from 'react';
import { ToolId, TOOLS } from '../registry/tools';

const FAVORITES_KEY = 'toolsathi_favorites';
const RECENT_KEY = 'toolsathi_recent';
const MAX_RECENT = 6;

const validToolIds = new Set<string>(TOOLS.map((t) => t.id));

function readToolIds(key: string): ToolId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is ToolId => typeof id === 'string' && validToolIds.has(id));
  } catch {
    return [];
  }
}

export function useToolPreferences() {
  const [favorites, setFavorites] = useState<ToolId[]>(() => readToolIds(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState<ToolId[]>(() => readToolIds(RECENT_KEY));

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore storage errors
    }
  }, [recentIds]);

  const toggleFavorite = useCallback((id: ToolId) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const isFavorite = useCallback((id: ToolId) => favorites.includes(id), [favorites]);

  const recordRecent = useCallback((id: ToolId) => {
    setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, MAX_RECENT));
  }, []);

  const clearRecent = useCallback(() => {
    setRecentIds([]);
  }, []);

  return {
    favorites,
    recentIds,
    toggleFavorite,
    isFavorite,
    recordRecent,
    clearRecent,
  };
}
