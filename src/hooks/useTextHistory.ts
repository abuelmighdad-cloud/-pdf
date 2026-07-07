import { useState, useEffect, useRef, useCallback } from 'react';

export function useTextHistory(
  externalValue: string,
  onExternalChange: (val: string) => void
) {
  const historyRef = useRef<{
    past: string[];
    present: string;
    future: string[];
  }>({
    past: [],
    present: externalValue,
    future: [],
  });

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Keep track of the last value saved to past to avoid duplicate saves
  const lastSavedValueRef = useRef(externalValue);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync with external changes (like loading templates or empty document)
  useEffect(() => {
    if (externalValue !== historyRef.current.present) {
      // If it changed externally (not from our own undo/redo/type),
      // we reset the history to make this the new starting point.
      historyRef.current = {
        past: [],
        present: externalValue,
        future: [],
      };
      lastSavedValueRef.current = externalValue;
      setCanUndo(false);
      setCanRedo(false);
    }
  }, [externalValue]);

  const updateStatus = useCallback(() => {
    setCanUndo(historyRef.current.past.length > 0);
    setCanRedo(historyRef.current.future.length > 0);
  }, []);

  const saveToHistory = useCallback((newValue: string) => {
    const { past, present } = historyRef.current;
    
    // Don't save if there are no changes
    if (newValue === present) return;

    // Push the current present to past
    historyRef.current.past = [...past, present].slice(-50); // Keep last 50 edits
    historyRef.current.present = newValue;
    historyRef.current.future = []; // Clear redo stack on new action
    lastSavedValueRef.current = newValue;

    updateStatus();
  }, [updateStatus]);

  const handleType = (newValue: string) => {
    // 1. Immediately update parent so UI is responsive
    onExternalChange(newValue);
    historyRef.current.present = newValue;

    // 2. Debounce the saving to history past stack, so we don't save every keystroke.
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // If there is a space, enter, or other word boundaries, we can save sooner.
    const lastChar = newValue.slice(-1);
    const prevChar = lastSavedValueRef.current.slice(-1);
    const isWordBoundary = (lastChar === ' ' && prevChar !== ' ') || 
                           (lastChar === '\n' && prevChar !== '\n');

    if (isWordBoundary) {
      saveToHistory(newValue);
    } else {
      debounceTimerRef.current = setTimeout(() => {
        saveToHistory(newValue);
      }, 800); // Save after 800ms of inactivity
    }
  };

  const undo = useCallback(() => {
    // If typing was in progress, save the very current present to past first if not already saved
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    const { past, present, future } = historyRef.current;
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    const remainingPast = past.slice(0, past.length - 1);

    historyRef.current = {
      past: remainingPast,
      present: previous,
      future: [present, ...future],
    };
    
    lastSavedValueRef.current = previous;
    onExternalChange(previous);
    updateStatus();
  }, [onExternalChange, updateStatus]);

  const redo = useCallback(() => {
    const { past, present, future } = historyRef.current;
    if (future.length === 0) return;

    const next = future[0];
    const remainingFuture = future.slice(1);

    historyRef.current = {
      past: [...past, present],
      present: next,
      future: remainingFuture,
    };

    lastSavedValueRef.current = next;
    onExternalChange(next);
    updateStatus();
  }, [onExternalChange, updateStatus]);

  // Handle global keydowns for Ctrl+Z and Ctrl+Y
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger if inside the main container or an input is focused to keep default text experience intact
      const activeEl = document.activeElement;
      if (activeEl && activeEl.tagName === 'TEXTAREA') {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const modifier = isMac ? e.metaKey : e.ctrlKey;

        if (modifier && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
        } else if (modifier && e.key.toLowerCase() === 'y') {
          e.preventDefault();
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo]);

  return {
    handleType,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}
