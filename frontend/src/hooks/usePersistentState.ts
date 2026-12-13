import { useCallback, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

function read<T>(key: string, initial: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? initial : (JSON.parse(stored) as T);
  } catch {
    return initial;
  }
}

/**
 * useState backed by localStorage, so settings survive a reload.
 * The value is written immediately on update (not in an effect), so a reload
 * right after a change cannot lose it.
 */
export function usePersistentState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => read(key, initial));
  const latest = useRef(value);

  const setPersistent = useCallback<Dispatch<SetStateAction<T>>>(
    updater => {
      const next =
        typeof updater === 'function' ? (updater as (prev: T) => T)(latest.current) : updater;
      latest.current = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage can be unavailable (private mode, quota); the app still works.
      }
      setValue(next);
    },
    [key],
  );

  return [value, setPersistent];
}
