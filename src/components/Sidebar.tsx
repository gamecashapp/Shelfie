import { Library, LayoutDashboard, Calendar as CalendarIcon, Heart, Moon, Sun, CloudOff, Target, Plus, Menu, X, Download, Upload, Trash2, WifiOff, RefreshCw, CheckCircle, AlertCircle, Smartphone, Zap } from 'lucide-react';
import { ViewState } from '../types';
import { useStore } from '../StoreContext';
import { useState, useEffect, useRef } from 'react';
import { googleSignIn, getAccessToken, hasActiveSession } from '../lib/auth';
import localforage from 'localforage';
import { DEMO_DATA } from '../demoData';

export default function Sidebar({ currentView, setView, onAddBook }: { currentView: ViewState, setView: (v: ViewState) => void, onAddBook: () => void }) {
  const { state, setTheme, replaceState, triggerSync, setDriveSynced } = useStore();
  const [isAuthenticated, setIsAuthenticated] = useState(hasActiveSession());
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(() => {
    if (hasActiveSession()) {
      getAccessToken().then(token => {
        if (token) {
          setIsAuthenticated(true);
          setSessionExpired(false);
          if (state.driveSynced && state.syncStatus !== 'synced') {
            triggerSync();
          }
        } else {
          setIsAuthenticated(false);
          setSessionExpired(true);
        }
      });
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [state.driveSynced, state.syncStatus, triggerSync]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleLoadDemo = () => {
    if (window.confirm("This will overwrite your current library with the demo dataset. Continue?")) {
      try {
        localStorage.setItem('shelfie_db', JSON.stringify(DEMO_DATA));
        localStorage.setItem('shelfie_books', JSON.stringify(DEMO_DATA.books));
        localStorage.setItem('shelfie_habits', JSON.stringify(DEMO_DATA.habitLogs));
        localStorage.setItem('shelfie_events', JSON.stringify([])); 
        window.location.reload();
      } catch (e) {
        console.error(e);
        alert('Failed to seed data');
      }
    }
  };

  const toggleTheme = () => {
    setTheme(state.theme === 'light' ? 'dark' : 'light');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shelfie-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.books) {
          if (window.confirm(`Are you sure you want to restore from backup? This will overwrite your current library.`)) {
             replaceState(parsed);
          }
        } else if (Array.isArray(parsed)) {
          if (window.confirm(`Are you sure you want to restore from legacy backup? This will replace your current library.`)) {
             replaceState({ books: parsed });
          }
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Failed to parse backup file.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleClearData = async () => {
    if (window.confirm('⚠️ WARNING: This will permanently delete ALL local books, habits, and settings. This cannot be undone. Are you absolutely sure?')) {
      if (window.confirm('Final confirmation: Delete all data?')) {
        await localforage.clear();
        window.location.reload();
      }
    }
  };

  const handleSyncClick = async () => {
    try {
      setPopupBlocked(false);
      if (!isAuthenticated) {
        const result = await googleSignIn();
        if (result?.accessToken) {
          setIsAuthenticated(true);
          setDriveSynced(true);
          triggerSync();
        }
      } else {
        triggerSync();
      }
    } catch (e: any) {
      if (e.message === 'POPUP_BLOCKED') {
        setPopupBlocked(true);
      } else {
        console.error(e);
        alert('Authentication failed.');
      }
    }
  };

  const getSyncStatusUI = () => {
    if (sessionExpired) return { icon: <AlertCircle size={18} />, text: 'Session Expired', color: 'text-red-500' };
    if (!isAuthenticated) return { icon: <CloudOff size={18} className="text-gray-400" />, text: 'Connect Drive', color: 'text-gray-500' };
    if (state.syncStatus === 'offline') return { icon: <WifiOff size={18} />, text: 'Offline Mode', color: 'text-gray-400' };
    if (state.syncStatus === 'syncing') return { icon: <RefreshCw size={18} className="animate-spin" />, text: 'Syncing...', color: 'text-blue-500' };
    if (state.syncStatus === 'synced') return { icon: <CheckCircle size={18} />, text: 'Synced', color: 'text-green-600 dark:text-green-500' };
    if (state.syncStatus === 'error') return { icon: <AlertCircle size={18} />, text: 'Sync Alert', color: 'text-red-500' };
    return { icon: <CloudOff size={18} />, text: 'Connect Drive', color: 'text-gray-500' };
  };

  const syncUI = getSyncStatusUI();

  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'library', label: 'Library & Shelves', icon: <Library size={18} /> },
    { id: 'series', label: 'Series', icon: <Library size={18} /> },
    { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={18} /> },
    { id: 'habits', label: 'Habit + Challenge', icon: <Target size={18} /> },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden sticky top-0 z-40 bg-[var(--color-brand-bg)] border-b border-[var(--color-brand-muted)] p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-1 -ml-1 text-[var(--color-brand-text)] hover:text-[var(--color-brand-accent)] transition-colors">
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-2">
            <Library className="text-[var(--color-brand-accent)]" size={24} />
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-brand-accent)]">Shelfie</h1>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={handleSyncClick}
            disabled={state.syncStatus === 'syncing'}
            className={`p-2 rounded-full hover:bg-[var(--color-brand-muted)] transition-colors ${syncUI.color}`}
          >
            {syncUI.icon}
          </button>
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-[var(--color-brand-muted)] transition-colors text-[var(--color-brand-text)]"
          >
            {state.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-50 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Desktop static, Mobile drawer) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-brand-bg)] border-r border-[var(--color-brand-muted)] flex flex-col shrink-0 transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 flex items-center justify-between md:mb-8">
          <div className="flex items-center gap-2">
            <Library className="text-[var(--color-brand-accent)]" size={28} />
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-brand-accent)]">Shelfie</h1>
          </div>
          <button className="md:hidden p-1 text-[var(--color-brand-text)] hover:bg-[var(--color-brand-muted)] rounded-full transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-3 w-full">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setView(item.id); setIsMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                currentView === item.id 
                  ? 'bg-[var(--color-brand-accent)] text-white shadow-sm' 
                  : 'text-[var(--color-brand-text)] hover:bg-[var(--color-brand-muted)]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <div className="hidden md:block my-4 border-t border-[var(--color-brand-muted)] mx-2"></div>
          
          <button
            onClick={onAddBook}
            className="hidden md:flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap bg-[var(--color-brand-accent)] text-white hover:opacity-90 shadow-sm"
          >
            <Plus size={18} />
            Add Book
          </button>
        </nav>

        {/* Desktop actions (Also visible in mobile drawer at the bottom) */}
        <div className="mt-auto p-4 flex flex-col gap-2">
          
          <div className="my-1 border-t border-[var(--color-brand-muted)] mx-2"></div>
          
          {deferredPrompt && (
            <button 
              onClick={handleInstallClick}
              className="px-3 py-2.5 rounded-xl bg-[var(--color-brand-accent)] text-white hover:opacity-90 transition-colors flex items-center gap-3 text-sm font-bold w-full text-left shadow-sm"
            >
              <Smartphone size={18} /> Install App
            </button>
          )}

          <button 
            onClick={handleExport}
            className="px-3 py-2.5 rounded-xl hover:bg-[var(--color-brand-muted)] transition-colors text-[var(--color-brand-text)] flex items-center gap-3 text-sm font-medium w-full text-left"
          >
            <Download size={18} /> Export Backup
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2.5 rounded-xl hover:bg-[var(--color-brand-muted)] transition-colors text-[var(--color-brand-text)] flex items-center gap-3 text-sm font-medium w-full text-left"
          >
            <Upload size={18} /> Import Backup
          </button>
          <input type="file" accept=".json" ref={fileInputRef} onChange={handleImport} className="hidden" />

          <button 
            onClick={handleClearData}
            className="px-3 py-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-red-600 dark:text-red-400 flex items-center gap-3 text-sm font-medium w-full text-left"
          >
            <Trash2 size={18} /> Clear Local Data
          </button>

          <button 
            onClick={handleLoadDemo}
            className="px-3 py-2.5 rounded-xl hover:bg-yellow-50 dark:hover:bg-yellow-950/30 transition-colors text-yellow-600 dark:text-yellow-400 flex items-center gap-3 text-sm font-medium w-full text-left"
          >
            <Zap size={18} /> Load Demo Data
          </button>

          <button 
            onClick={handleSyncClick}
            disabled={state.syncStatus === 'syncing'}
            className={`px-3 py-2.5 rounded-xl hover:bg-[var(--color-brand-muted)] transition-colors flex items-center gap-3 text-sm font-medium w-full text-left ${syncUI.color}`}
          >
            {syncUI.icon} {syncUI.text}
          </button>
          
          {popupBlocked && (
            <div className="px-3 py-2 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg">
              Popup blocked by preview window. Please use the 'Open in New Tab' icon at the top right of the screen to connect your Drive safely.
            </div>
          )}

          {sessionExpired && (
            <div className="px-3 py-2 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg">
              Session expired. Please click to reconnect Google Drive safely.
            </div>
          )}
          
          <button 
            onClick={toggleTheme}
            className="px-3 py-2.5 rounded-xl hover:bg-[var(--color-brand-muted)] transition-colors text-[var(--color-brand-text)] flex items-center gap-3 text-sm font-medium w-full text-left"
          >
            {state.theme === 'light' ? <><Moon size={18} /> Dark Mode</> : <><Sun size={18} /> Light Mode</>}
          </button>
        </div>
      </aside>
    </>
  );
}
