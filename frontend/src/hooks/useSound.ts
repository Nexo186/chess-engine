import { useCallback, useEffect, useRef } from 'react';
import { playSound } from '../sound';
import type { SoundName } from '../sound';

/** Returns a stable play function that respects the latest mute setting. */
export function useSound(enabled: boolean): (name: SoundName) => void {
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  return useCallback((name: SoundName) => {
    if (enabledRef.current) playSound(name);
  }, []);
}
