/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { StoreProvider, useStore } from './StoreContext';
import { ViewState } from './types';
import { Plus } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Library from './components/Library';
import CalendarView from './components/CalendarView';
import HabitsChallenge from './components/HabitsChallenge';
import Wishlist from './components/Wishlist';
import Series from './components/Series';
import Sidebar from './components/Sidebar';
import BookDrawer from './components/BookDrawer';

function AppContent() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[var(--color-brand-bg)] text-[var(--color-brand-text)] flex flex-col md:flex-row font-sans transition-colors duration-300 relative">
      <Sidebar currentView={view} setView={setView} onAddBook={() => setSelectedBookId('new')} />
      
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 md:overflow-y-auto md:h-screen">
        {view === 'dashboard' && <Dashboard onBookClick={setSelectedBookId} />}
        {view === 'library' && <Library onBookClick={setSelectedBookId} />}
        {view === 'series' && <Series onBookClick={setSelectedBookId} />}
        {view === 'calendar' && <CalendarView onBookClick={setSelectedBookId} />}
        {view === 'habits' && <HabitsChallenge />}
        {view === 'wishlist' && <Wishlist onBookClick={setSelectedBookId} />}
      </main>

      {/* Mobile FAB */}
      <button 
        onClick={() => setSelectedBookId('new')}
        className="md:hidden fixed bottom-6 right-6 z-40 bg-[var(--color-brand-accent)] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
      >
        <Plus size={28} />
      </button>

      {selectedBookId && (
        <BookDrawer 
          bookId={selectedBookId} 
          onClose={() => setSelectedBookId(null)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

