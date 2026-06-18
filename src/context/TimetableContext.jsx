/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useReducer, useEffect } from 'react';

const TimetableContext = createContext(null);

const STORAGE_KEY = 'classsync_timetable';

const DEFAULT_STATE = {
  classes: [],
  semesterStart: '',
  semesterEnd: '',
  reminders: [10, 60], // minutes before
};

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

    case 'BULK_IMPORT':
      return { ...state, classes: [...state.classes, ...action.payload] };

    case 'CLEAR_ALL':
      return { ...state, classes: [] };

    case 'CLEAR_EVENT_IDS':
      return {
        ...state,
        classes: state.classes.map(c => ({ ...c, calendarEventId: null })),
      };

    case 'HYDRATE':
      return action.payload;

    default:
      return state;
  }
}

export function TimetableProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);

  /* ── Restore from localStorage on mount ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        dispatch({ type: 'HYDRATE', payload: JSON.parse(saved) });
      }
    } catch { /* ignore */ }
  }, []);

  /* ── Persist to localStorage on every change ── */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const actions = {
    addClass:      (cls)    => dispatch({ type: 'ADD_CLASS',      payload: cls }),
    editClass:     (cls)    => dispatch({ type: 'EDIT_CLASS',     payload: cls }),
    deleteClass:   (id)     => dispatch({ type: 'DELETE_CLASS',   payload: id }),
    setSemester:   (s, e)   => dispatch({ type: 'SET_SEMESTER',   payload: { start: s, end: e } }),
    setReminders:  (arr)    => dispatch({ type: 'SET_REMINDERS',  payload: arr }),
    updateEventId: (id, eId)=> dispatch({ type: 'UPDATE_EVENT_ID',payload: { id, calendarEventId: eId } }),
    clearEventIds: ()       => dispatch({ type: 'CLEAR_EVENT_IDS' }),
    bulkImport:    (arr)    => dispatch({ type: 'BULK_IMPORT',  payload: arr }),
    clearAll:      ()       => dispatch({ type: 'CLEAR_ALL' }),
  };

  return (
    <TimetableContext.Provider value={{ ...state, ...actions }}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetable() {
  const ctx = useContext(TimetableContext);
  if (!ctx) throw new Error('useTimetable must be used within TimetableProvider');
  return ctx;
}
