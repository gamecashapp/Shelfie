import { useState, useEffect, useCallback, useRef } from 'react';
import localforage from 'localforage';
import { Book, AppState, HabitLogEntry, ChallengeConfig, AgendaEvent } from './types';
import { MOCK_BOOKS } from './data';
import { DEMO_DATA } from './demoData';
import { saveToDrive, loadFromDrive } from './lib/gdrive';
import { getAccessToken } from './lib/auth';

const STORAGE_KEY = 'shelfie_db';

const defaultState: AppState = {
  books: MOCK_BOOKS,
  events: [],
  theme: 'light',
  driveSynced: false,
  habitStreak: 0,
  longestStreak: 0,
  habitLogs: {},
  challenge: {
    dailyTarget: 25,
    unit: 'pages',
    durationDays: 365,
    startDate: new Date().toISOString().split('T')[0]
  },
  syncStatus: 'offline',
};

function getInitialState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migration from old schema
      const merged = { ...defaultState, ...parsed };
      if (!merged.events) merged.events = [];
      if (merged.habitLog && merged.habitLog.length > 0 && Object.keys(merged.habitLogs).length === 0) {
        merged.habitLog.forEach((date: string) => {
          merged.habitLogs[date] = { amount: merged.challenge.dailyTarget || 25, updatedAt: new Date().toISOString() };
        });
        delete merged.habitLog;
      }
      if (merged.legacyHabitLogs) {
         Object.entries(merged.legacyHabitLogs).forEach(([date, amount]) => {
            merged.habitLogs[date] = { amount: amount as number, updatedAt: new Date().toISOString() };
         });
         delete merged.legacyHabitLogs;
      }
      
      // If local items were previously numbers, fix them
      Object.entries(merged.habitLogs).forEach(([k, v]) => {
         if (typeof v === 'number') {
            merged.habitLogs[k] = { amount: v, updatedAt: new Date().toISOString() };
         }
      });
      
      // Reset ephemeral sync state on boot
      merged.syncStatus = merged.driveSynced ? 'local_mode' : 'offline';
      
      return merged;
    }
  } catch (e) {
    console.error('Failed to parse localStorage', e);
  }
  
  // AUTO-SEED DEMO DATA ON FIRST LAUNCH
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DATA));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
  return DEMO_DATA;
}

export function useShelfieStore() {
  const [state, setState] = useState<AppState>(getInitialState);
  const [isLoaded, setIsLoaded] = useState(true); // Synchronously loaded
  const skipNextSave = useRef(false);

  // Sync effect
  useEffect(() => {
    if (!isLoaded) return;
    
    // Auto sync if online
    const handleOnline = () => {
      triggerSync();
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', () => {
       setState(s => ({ ...s, syncStatus: 'offline' }));
    });
    
    if (navigator.onLine && state.driveSynced) {
       triggerSync();
    } else if (!navigator.onLine) {
       setState(s => ({ ...s, syncStatus: 'offline' }));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', () => {});
    };
  }, [isLoaded, state.driveSynced]);

  // Persist local changes and push to remote
  useEffect(() => {
    if (!isLoaded) return;
    
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Fallback update to localforage for compatibility if needed later
      localforage.setItem(STORAGE_KEY, state).catch(() => {});
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
    
    // Only auto-push if we made local changes, and we are synced
    if (!skipNextSave.current && state.driveSynced && navigator.onLine && state.syncStatus !== 'syncing') {
       // Debounce saving
       const t = setTimeout(() => {
          saveToDrive(state).then(() => {
             setState(s => ({ ...s, syncStatus: 'synced', lastSync: new Date().toISOString() }));
          }).catch(e => {
             console.error('Drive save failed', e);
             setState(s => ({ ...s, syncStatus: 'local_mode' }));
          });
       }, 2000);
       return () => clearTimeout(t);
    }
    skipNextSave.current = false;
  }, [state, isLoaded]);

  const mergeState = (remote: AppState) => {
     setState(local => {
        const newBooks = [...local.books];
        remote.books.forEach(rBook => {
           const lBookIndex = newBooks.findIndex(b => b.id === rBook.id);
           if (lBookIndex === -1) {
              newBooks.push(rBook);
           } else {
              const lBook = newBooks[lBookIndex];
              const lTime = new Date(lBook.updatedAt || 0).getTime();
              const rTime = new Date(rBook.updatedAt || 0).getTime();
              if (rTime > lTime) {
                 newBooks[lBookIndex] = rBook;
              }
           }
        });
        
        const newHabits = { ...local.habitLogs };
        Object.entries(remote.habitLogs).forEach(([date, rLog]) => {
           const lLog = newHabits[date];
           if (!lLog) {
              newHabits[date] = rLog;
           } else {
              const lTime = new Date(lLog.updatedAt || 0).getTime();
              const rTime = new Date(rLog.updatedAt || 0).getTime();
              if (rTime > lTime) {
                 newHabits[date] = rLog;
              }
           }
        });
        
        const newEvents = [...(local.events || [])];
        if (remote.events) {
           remote.events.forEach(rEvent => {
              const lEventIndex = newEvents.findIndex(e => e.id === rEvent.id);
              if (lEventIndex === -1) {
                 newEvents.push(rEvent);
              } else {
                 const lEvent = newEvents[lEventIndex];
                 const lTime = new Date(lEvent.updatedAt || 0).getTime();
                 const rTime = new Date(rEvent.updatedAt || 0).getTime();
                 if (rTime > lTime) {
                    newEvents[lEventIndex] = rEvent;
                 }
              }
           });
        }
        
        const merged = { ...local, books: newBooks, habitLogs: newHabits, events: newEvents, syncStatus: 'synced' as const, lastSync: new Date().toISOString() };
        if (remote.challenge && (!local.challenge || new Date(remote.challenge.updatedAt || 0).getTime() > new Date(local.challenge.updatedAt || 0).getTime())) {
           merged.challenge = remote.challenge;
        }
        skipNextSave.current = true; // prevent re-uploading right after merge
        return merged;
     });
  };

  const triggerSync = async () => {
    setState(s => ({ ...s, syncStatus: 'syncing' }));
    try {
      const token = await getAccessToken();
      if (!token) {
         setState(s => ({ ...s, syncStatus: 'local_mode' }));
         return;
      }
      const remote = await loadFromDrive();
      if (remote) {
         mergeState(remote);
      } else {
         // If nothing on drive, just push current state
         await saveToDrive(state);
         setState(s => ({ ...s, syncStatus: 'synced', lastSync: new Date().toISOString() }));
      }
    } catch (e) {
      console.error('Sync error:', e);
      setState(s => ({ ...s, syncStatus: 'local_mode' }));
    }
  };

  const updateBook = useCallback((id: string, updates: Partial<Book>) => {
    setState((s) => {
      if (updates.status === 'Completed' && navigator.vibrate) {
        navigator.vibrate([10, 50, 10]); // Success vibration
      }
      return {
        ...s,
        books: s.books.map((b) => (b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString(), pendingSync: true } : b)),
      }
    });
  }, []);

  const addBook = useCallback((book: Book) => {
    setState((s) => ({ ...s, books: [...s.books, { ...book, updatedAt: new Date().toISOString(), pendingSync: true }] }));
  }, []);

  const deleteBook = useCallback((id: string) => {
    setState((s) => ({ ...s, books: s.books.filter((b) => b.id !== id) }));
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setState((s) => ({ ...s, theme }));
  }, []);

  const setDriveSynced = useCallback((driveSynced: boolean) => {
    setState((s) => ({ ...s, driveSynced }));
    if (driveSynced) {
       triggerSync();
    }
  }, []);

  const logHabit = useCallback((amount: number, dateStr?: string) => {
    if (navigator.vibrate) navigator.vibrate(10);
    const targetDate = dateStr || new Date().toISOString().split('T')[0];
    setState((s) => {
      const currentEntry = s.habitLogs[targetDate];
      const currentAmount = currentEntry?.amount || 0;
      const newAmount = currentAmount + amount;
      
      const newLogs = { ...s.habitLogs, [targetDate]: { amount: newAmount, updatedAt: new Date().toISOString() } };
      
      // Calculate streak dynamically
      const sortedDates = Object.keys(newLogs)
        .filter(d => newLogs[d].amount > 0)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        
      let currentStreak = 0;
      let checkDate = new Date();
      // Adjust checkDate to start checking from today
      
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (newLogs[todayStr]?.amount > 0) {
        currentStreak = 1;
        checkDate = new Date();
      } else if (newLogs[yesterdayStr]?.amount > 0) {
        currentStreak = 1;
        checkDate = yesterday;
      }

      if (currentStreak > 0) {
        while (true) {
          checkDate.setDate(checkDate.getDate() - 1);
          const dStr = checkDate.toISOString().split('T')[0];
          if (newLogs[dStr]?.amount > 0) {
            currentStreak++;
          } else {
            break;
          }
        }
      }

      return { 
        ...s, 
        habitLogs: newLogs, 
        habitStreak: currentStreak,
        longestStreak: Math.max(s.longestStreak, currentStreak)
      };
    });
  }, []);

  const setChallengeConfig = useCallback((config: Partial<ChallengeConfig>) => {
    setState((s) => ({
      ...s,
      challenge: { ...s.challenge, ...config, updatedAt: new Date().toISOString() }
    }));
  }, []);

  const replaceState = useCallback((newState: Partial<AppState>) => {
    setState(s => ({ ...s, ...newState }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState(DEMO_DATA);
    localforage.setItem(STORAGE_KEY, DEMO_DATA).catch(console.error);
  }, []);

  const addEvent = useCallback((event: AgendaEvent) => {
    setState((s) => ({ ...s, events: [...(s.events || []), { ...event, updatedAt: new Date().toISOString() }] }));
  }, []);

  const updateEvent = useCallback((id: string, updates: Partial<AgendaEvent>) => {
    setState((s) => ({
      ...s,
      events: (s.events || []).map((e) => (e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e)),
    }));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((s) => ({ ...s, events: (s.events || []).filter((e) => e.id !== id) }));
  }, []);

  return {
    state,
    isLoaded,
    triggerSync,
    updateBook,
    addBook,
    deleteBook,
    setTheme,
    setDriveSynced,
    logHabit,
    setChallengeConfig,
    replaceState,
    loadDemoData,
    addEvent,
    updateEvent,
    deleteEvent,
  };
}
