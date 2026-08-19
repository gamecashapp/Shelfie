import { useStore } from '../StoreContext';
import { Book } from '../types';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Plus, BookOpen, Clock, Trophy, Quote, Cloud, X } from 'lucide-react';
import { useState, useMemo } from 'react';
import { INSPIRATIONAL_QUOTES } from '../lib/quotes';
import { googleSignIn } from '../lib/auth';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard({ onBookClick }: { onBookClick: (id: string) => void }) {
  const { state, updateBook, setDriveSynced, triggerSync } = useStore();
  const currentlyReading = state.books.filter(b => b.status === 'Reading Now');
  const tbrBooks = state.books.filter(b => b.status === 'To Be Read');
  
  const totalBooks = state.books.length;
  const readBooks = state.books.filter(b => b.status === 'Completed').length;
  const totalCost = state.books.reduce((acc, b) => acc + (b.economics?.cost || 0), 0);
  
  const [randomTbr, setRandomTbr] = useState<Book | null>(null);
  const [dismissBanner, setDismissBanner] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);

  // Quote of the day - use day of year so it stays constant for 24h
  const dailyQuote = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    
    return INSPIRATIONAL_QUOTES[dayOfYear % INSPIRATIONAL_QUOTES.length];
  }, []);

  const handleAddProgress = (e: React.MouseEvent, book: Book) => {
    e.stopPropagation();
    const addAmount = book.progress.unit === 'pages' ? 10 : 15;
    const newProgress = Math.min(book.progress.current + addAmount, book.progress.total);
    updateBook(book.id, { 
      progress: { ...book.progress, current: newProgress },
      status: newProgress >= book.progress.total ? 'Completed' : 'Reading Now'
    });
  };

  const pickNextRead = () => {
    if (tbrBooks.length === 0) return;
    const randomIndex = Math.floor(Math.random() * tbrBooks.length);
    setRandomTbr(tbrBooks[randomIndex]);
  };

  const handleConnectDrive = async () => {
    try {
      setPopupBlocked(false);
      const result = await googleSignIn();
      if (result?.accessToken) {
        setDriveSynced(true);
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

  const statusData = {
    labels: ['Completed', 'Reading Now', 'To Be Read', 'Wishlist', 'DNF'],
    datasets: [{
      data: [
        readBooks,
        currentlyReading.length,
        tbrBooks.length,
        state.books.filter(b => b.status === 'Wishlist').length,
        state.books.filter(b => b.status === 'Didn\'t Finish').length
      ],
      backgroundColor: ['#2D5A46', '#529E7A', '#E6DFD3', '#1A1A1A', '#EF4444'],
      borderWidth: 0,
    }]
  };

  const formatData = {
    labels: ['Physical', 'Digital', 'Audio'],
    datasets: [{
      data: [
        state.books.filter(b => b.meta.format === 'Physical').length,
        state.books.filter(b => b.meta.format === 'Digital').length,
        state.books.filter(b => b.meta.format === 'Audio').length
      ],
      backgroundColor: ['#1A1D20', '#529E7A', '#E6DFD3'],
      borderWidth: 0,
    }]
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Welcome Banner */}
      {!state.driveSynced && !dismissBanner && (
        <section className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 relative">
          <button 
            onClick={() => setDismissBanner(true)}
            className="absolute top-4 right-4 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-800 p-1 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-2">Welcome to Shelfie!</h2>
              <p className="text-blue-800 dark:text-blue-200 mb-1">
                Your data is currently saving locally to this device.
              </p>
              <p className="text-blue-700 dark:text-blue-300 text-sm">
                Connect Google Drive to enable cross-device sync and protect your data from accidental browser clears.
              </p>
            </div>
            <button 
              onClick={handleConnectDrive}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 whitespace-nowrap transition-colors shadow-sm"
            >
              <Cloud size={18} /> Connect Google Drive
            </button>
          </div>
          {popupBlocked && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-800 dark:text-red-200 text-sm mt-4">
              Popup blocked by preview window. Please use the 'Open in New Tab' icon at the top right of the screen to connect your Drive safely.
            </div>
          )}
        </section>
      )}

      {/* Currently Reading Hero */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <BookOpen size={20} className="text-[var(--color-brand-accent)]" /> Currently Reading
        </h2>
        {currentlyReading.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentlyReading.map(book => (
              <div 
                key={book.id} 
                onClick={() => onBookClick(book.id)}
                className="bg-[var(--color-brand-surface)] rounded-2xl shadow-sm border border-[var(--color-brand-muted)] p-4 flex gap-4 cursor-pointer hover:shadow-md transition-shadow"
              >
                <img src={book.coverUrl} alt={book.title} className="w-24 h-36 object-cover rounded-lg shadow-sm" />
                <div className="flex-1 flex flex-col">
                  <h3 className="font-bold leading-tight mb-1">{book.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-auto">{book.author}</p>
                  
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span>{book.progress.current} / {book.progress.total} {book.progress.unit}</span>
                      <span>{Math.round((book.progress.current / book.progress.total) * 100)}%</span>
                    </div>
                    <div className="w-full bg-[var(--color-brand-muted)] rounded-full h-2 mb-3">
                      <div 
                        className="bg-[var(--color-brand-accent)] h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${(book.progress.current / book.progress.total) * 100}%` }}
                      ></div>
                    </div>
                    <button 
                      onClick={(e) => handleAddProgress(e, book)}
                      className="w-full py-1.5 bg-[var(--color-brand-bg)] hover:bg-[var(--color-brand-muted)] border border-[var(--color-brand-muted)] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus size={16} /> Log {book.progress.unit === 'pages' ? '10 pages' : '15 mins'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-[var(--color-brand-surface)] rounded-2xl border border-[var(--color-brand-muted)]">
            <p className="text-gray-500">Not reading anything right now. Time to start a new book!</p>
          </div>
        )}
      </section>

      {/* Quote of the Day */}
      <section className="bg-[var(--color-brand-surface)] rounded-2xl shadow-sm border border-[var(--color-brand-muted)] p-6 relative overflow-hidden">
        <div className="absolute top-4 right-4 opacity-5">
          <Quote size={80} />
        </div>
        <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-brand-accent)] mb-3">
            Quote of the Day
          </div>
          <p className="text-xl md:text-2xl font-serif italic mb-4 leading-relaxed">
            "{dailyQuote.text}"
          </p>
          <p className="text-sm font-bold text-gray-500">
            — {dailyQuote.author}
          </p>
        </div>
      </section>

      {/* Stats Panel & Next Read Picker */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="col-span-1 lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col justify-center items-center text-center">
            <BookOpen size={24} className="text-[var(--color-brand-accent)] mb-2" />
            <div className="text-2xl font-bold">{totalBooks}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Total Books</div>
          </div>
          <div className="bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col justify-center items-center text-center">
            <Trophy size={24} className="text-[var(--color-brand-accent)] mb-2" />
            <div className="text-2xl font-bold">{readBooks}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Completed</div>
          </div>
          <div className="bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col justify-center items-center text-center">
            <Clock size={24} className="text-[var(--color-brand-accent)] mb-2" />
            <div className="text-2xl font-bold">{state.habitStreak}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Day Streak</div>
          </div>
          <div className="bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col justify-center items-center text-center">
            <span className="text-xl font-bold text-[var(--color-brand-accent)] mb-2">$</span>
            <div className="text-2xl font-bold">{totalCost.toFixed(2)}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Library Value</div>
          </div>
          
          {/* Charts within stats area */}
          <div className="col-span-2 bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex items-center justify-center">
            <div className="w-full h-56">
              <Doughnut data={statusData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: 'var(--color-brand-text)' } } } }} />
            </div>
          </div>
          <div className="col-span-2 bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex items-center justify-center">
             <div className="w-full h-56">
              <Doughnut data={formatData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: 'var(--color-brand-text)' } } } }} />
            </div>
          </div>
        </div>

        {/* Next Read Picker */}
        <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl border border-[var(--color-brand-accent)] shadow-sm flex flex-col">
          <h3 className="text-lg font-bold mb-2">Next Read Picker</h3>
          <p className="text-sm text-gray-500 mb-6">Can't decide? Let the shelf choose for you.</p>
          
          {randomTbr ? (
            <div className="flex flex-col items-center flex-1 animate-in zoom-in-95 duration-300">
              <img src={randomTbr.coverUrl} alt={randomTbr.title} className="w-32 h-48 object-cover rounded-lg shadow-md mb-4" />
              <h4 className="font-bold text-center">{randomTbr.title}</h4>
              <p className="text-sm text-gray-500">{randomTbr.author}</p>
              <button 
                onClick={() => onBookClick(randomTbr.id)}
                className="mt-4 px-6 py-2 bg-[var(--color-brand-accent)] text-white rounded-full font-medium hover:bg-opacity-90 transition-colors"
              >
                View Details
              </button>
              <button 
                onClick={pickNextRead}
                className="mt-2 text-sm text-[var(--color-brand-accent)] underline"
              >
                Pick another
              </button>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <button 
                onClick={pickNextRead}
                className="px-6 py-3 bg-[var(--color-brand-accent)] text-white rounded-full font-bold shadow-lg hover:bg-opacity-90 transition-all hover:scale-105 active:scale-95"
              >
                Pick My Next Read
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
