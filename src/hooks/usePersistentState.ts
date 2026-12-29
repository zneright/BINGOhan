import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/** useState saved to localStorage. `revive` turns saved JSON back into a valid value. */
export function usePersistentState<T>(
  key: string,
  revive: (saved: unknown) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      return revive(JSON.parse(localStorage.getItem(key) ?? 'null'));
    } catch {
      return revive(null);
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the game still works, it just won't survive a refresh.
    }
  }, [key, value]);
  return [value, setValue];
}
