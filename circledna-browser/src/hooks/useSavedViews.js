import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'circledna-saved-views';

export function useSavedViews() {
  const [views, setViews] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setViews(JSON.parse(saved));
    } catch {}
  }, []);

  const saveView = useCallback((name, filters) => {
    setViews(prev => {
      const next = [...prev.filter(v => v.name !== name), { name, filters, savedAt: Date.now() }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteView = useCallback((name) => {
    setViews(prev => {
      const next = prev.filter(v => v.name !== name);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { views, saveView, deleteView };
}
