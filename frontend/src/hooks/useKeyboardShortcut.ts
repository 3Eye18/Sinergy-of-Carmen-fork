import { useEffect, useCallback } from 'react';

interface KeyboardShortcutOptions {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

interface UseKeyboardShortcutProps {
  shortcut: KeyboardShortcutOptions;
  callback: (event: KeyboardEvent) => void;
  enabled?: boolean;
  target?: HTMLElement | Document;
}

export function useKeyboardShortcut({
  shortcut,
  callback,
  enabled = true,
  target = document,
}: UseKeyboardShortcutProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      const {
        key,
        ctrlKey = false,
        altKey = false,
        shiftKey = false,
        metaKey = false,
        preventDefault = true,
        stopPropagation = false,
      } = shortcut;

      // Guard against undefined event.key
      if (!event.key || !key) return;

      // Check if the pressed key matches our shortcut
      const keyMatches = event.key.toLowerCase() === key.toLowerCase();
      const modifiersMatch =
        event.ctrlKey === ctrlKey &&
        event.altKey === altKey &&
        event.shiftKey === shiftKey &&
        event.metaKey === metaKey;

      if (keyMatches && modifiersMatch) {
        if (preventDefault) {
          event.preventDefault();
        }
        if (stopPropagation) {
          event.stopPropagation();
        }
        callback(event);
      }
    },
    [shortcut, callback, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    target.addEventListener('keydown', handleKeyDown as EventListener);

    return () => {
      target.removeEventListener('keydown', handleKeyDown as EventListener);
    };
  }, [handleKeyDown, enabled, target]);
}

// Common keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  ESCAPE: { key: 'Escape' },
  ENTER: { key: 'Enter' },
  SPACE: { key: ' ' },
  TAB: { key: 'Tab' },
  ARROW_UP: { key: 'ArrowUp' },
  ARROW_DOWN: { key: 'ArrowDown' },
  ARROW_LEFT: { key: 'ArrowLeft' },
  ARROW_RIGHT: { key: 'ArrowRight' },
  CTRL_S: { key: 's', ctrlKey: true },
  CTRL_Z: { key: 'z', ctrlKey: true },
  CTRL_Y: { key: 'y', ctrlKey: true },
  CTRL_F: { key: 'f', ctrlKey: true },
  CTRL_R: { key: 'r', ctrlKey: true },
  CTRL_PLUS: { key: '=', ctrlKey: true },
  CTRL_MINUS: { key: '-', ctrlKey: true },
} as const;

export default useKeyboardShortcut;
