/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useReducer, useEffect, useRef, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';

const TimetableContext = createContext(null);

const STORAGE_KEY = 'classsync_timetable';

const DEFAULT_STATE = {
  classes: [],
  semesterStart: '',
  semesterEnd: '',
  reminders: [10, 60],
};

function deduplicate(arr) {
  const seen = new Set();
  return arr.filter(c => {
    const key = `${c.dayOfWeek}|${c.startTime}|${c.endTime}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_CLASS':
      return { ...state, classes: [...state.classes, action.payload] };

    case 'EDIT_CLASS':
      return {
        ...state,
        classes: state.classes.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      };

    case 'DELETE_CLASS':
      return { ...state, classes: state.classes.filter(c => c.id !== action.payload) };

    case 'SET_SEMESTER':
      return { ...state, semesterStart: action.payload.start, semesterEnd: action.payload.end };

    case 'SET_REMINDERS':
      return { ...state, reminders: action.payload };

    case 'UPDATE_EVENT_ID':
      return {
        ...state,
        classes: state.classes.map(c =>
          c.id === action.payload.id
            ? { ...c, calendarEventId: action.payload.calendarEventId }
            : c
        ),
      };

    case 'BULK_IMPORT': {
      // Ensure every imported class has a unique id (parsed classes have none)
      const withIds = action.payload.map(c => ({ ...c, id: c.id || uuidv4() }));
      const merged = [...state.classes, ...withIds];
      return { ...state, classes: deduplicate(merged) };
    }

    case 'CLEAR_ALL':
      return { ...state, classes: [] };

    case 'CLEAR_EVENT_IDS':
      return {
        ...state,
        classes: state.classes.map(c => ({ ...c, calendarEventId: null })),
      };

    case 'HYDRATE':
      return { ...DEFAULT_STATE, ...action.payload };

    default:
      return state;
  }
}

export function TimetableProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);
  const saveTimeoutRef = useRef(null);

  /* ── Restore from localStorage on mount ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.classes)) {
          dispatch({ type: 'HYDRATE', payload: parsed });
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch { /* ignore */ }
  }, []);

  /* ── Persist to localStorage with debounce ── */
  useEffect(() => {
    clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.warn('Failed to persist timetable to localStorage:', e);
      }
    }, 300);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [state]);

  const actions = useMemo(() => ({
    addClass: (cls) => dispatch({ type: 'ADD_CLASS', payload: cls }),
    editClass: (cls) => dispatch({ type: 'EDIT_CLASS', payload: cls }),
    deleteClass: (id) => dispatch({ type: 'DELETE_CLASS', payload: id }),
    setSemester: (s, e) => dispatch({ type: 'SET_SEMESTER', payload: { start: s, end: e } }),
    setReminders: (arr) => dispatch({ type: 'SET_REMINDERS', payload: arr }),
    updateEventId: (id, eId) => dispatch({ type: 'UPDATE_EVENT_ID', payload: { id, calendarEventId: eId } }),
    clearEventIds: () => dispatch({ type: 'CLEAR_EVENT_IDS' }),
    bulkImport: (arr) => dispatch({ type: 'BULK_IMPORT', payload: arr }),
    clearAll: () => dispatch({ type: 'CLEAR_ALL' }),
  }), []);

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);

  return (
    <TimetableContext.Provider value={value}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetable() {
  const ctx = useContext(TimetableContext);
  if (!ctx) throw new Error('useTimetable must be used within TimetableProvider');
  return ctx;
}
