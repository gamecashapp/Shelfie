import { useState, useMemo } from 'react';
import { useStore } from '../StoreContext';
import { 
  format, startOfMonth, endOfMonth, eachDayOfInterval, 
  isSameMonth, isToday, parseISO, startOfWeek, endOfWeek, 
  addMonths, subMonths, addWeeks, subWeeks, isSameDay, differenceInDays
} from 'date-fns';
import { 
  ChevronLeft, ChevronRight, CheckCircle2, Calendar as CalendarIcon, 
  List, CalendarDays, CalendarRange, Clock, BookOpen, MoreHorizontal, X, Plus
} from 'lucide-react';
import { Book } from '../types';

type ViewMode = 'month' | 'week' | 'agenda';
type EventFilter = 'All' | 'Return' | 'Release' | 'Target' | 'Agenda';

interface CalEvent {
  id: string;
  bookId?: string;
  type: 'return' | 'release' | 'target' | 'agenda' | 'finish_target';
  title: string;
  author?: string;
  coverUrl?: string;
  dateStr: string;
  dateObj: Date;
  book?: Book;
  description?: string;
}

export default function CalendarView({ onBookClick }: { onBookClick: (id: string) => void }) {
  const { state, updateBook, addEvent, deleteEvent } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [filter, setFilter] = useState<EventFilter>('All');
  const [activePopover, setActivePopover] = useState<{dateStr: string, events: CalEvent[]} | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', dateStr: format(new Date(), 'yyyy-MM-dd'), description: '' });

  // --- Date Range Calculations ---
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);

  const gridDays = useMemo(() => {
    if (viewMode === 'month') {
      const start = startOfWeek(monthStart);
      const end = endOfWeek(monthEnd);
      return eachDayOfInterval({ start, end });
    }
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [currentDate, viewMode, monthStart, monthEnd, weekStart, weekEnd]);

  // --- Navigation ---
  const navigate = (direction: 1 | -1) => {
    if (viewMode === 'month') {
      setCurrentDate(direction === 1 ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(direction === 1 ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    } else {
      setCurrentDate(direction === 1 ? addMonths(currentDate, 1) : subMonths(currentDate, 1)); // Agenda by month
    }
  };
  const goToday = () => setCurrentDate(new Date());

  // --- Events Compilation ---
  const allEvents = useMemo(() => {
    const events: CalEvent[] = [];
    state.books.forEach(b => {
      // 1. Return Due
      if (b.dates.returnDate) {
        events.push({
          id: `${b.id}-return`, bookId: b.id, type: 'return',
          title: b.title, author: b.author, coverUrl: b.coverUrl,
          dateStr: b.dates.returnDate, dateObj: parseISO(b.dates.returnDate), book: b
        });
      }
      // 2. Release Dates
      if (b.dates.publishDate && b.status !== 'Completed' && b.status !== 'Reading Now') {
        events.push({
          id: `${b.id}-release`, bookId: b.id, type: 'release',
          title: b.title, author: b.author, coverUrl: b.coverUrl,
          dateStr: b.dates.publishDate, dateObj: parseISO(b.dates.publishDate), book: b
        });
      }
      // 3. Target Finish Dates
      if (b.dates.targetFinish && b.status !== 'Completed') {
        events.push({
          id: `${b.id}-target`, bookId: b.id, type: 'target',
          title: b.title, author: b.author, coverUrl: b.coverUrl,
          dateStr: b.dates.targetFinish, dateObj: parseISO(b.dates.targetFinish), book: b
        });
      }
    });

    if (state.events) {
      state.events.forEach(e => {
        events.push({
          id: e.id, type: 'agenda',
          title: e.title, description: e.description,
          dateStr: e.dateStr, dateObj: parseISO(e.dateStr)
        });
      });
    }

    return events.sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
  }, [state.books, state.events]);

  // --- Interactions ---
  const handleEventAction = (e: React.MouseEvent, event: CalEvent) => {
    e.stopPropagation();
    setActivePopover(null);
    if (event.type === 'return' && event.bookId && event.book) {
      const action = window.prompt("Type '1' to Mark as Returned, or '2' to Extend 7 Days:");
      if (action === '1') {
        updateBook(event.bookId, { dates: { ...event.book.dates, returnDate: undefined } });
      } else if (action === '2') {
        const newDate = addWeeks(event.dateObj, 1);
        updateBook(event.bookId, { dates: { ...event.book.dates, returnDate: format(newDate, 'yyyy-MM-dd') } });
      }
    } else if (event.type === 'release' && event.bookId) {
      if (window.confirm(`Add "${event.title}" to Wishlist?`)) {
        updateBook(event.bookId, { status: 'Wishlist' });
      }
    } else if ((event.type === 'target' || event.type === 'finish_target') && event.bookId) {
      onBookClick(event.bookId);
    } else if (event.type === 'agenda') {
      if (window.confirm(`Delete event "${event.title}"?`)) {
        deleteEvent(event.id);
      }
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.dateStr) return;
    addEvent({
      id: `evt_${Date.now()}`,
      title: newEvent.title,
      dateStr: newEvent.dateStr,
      description: newEvent.description
    });
    setIsCreatingEvent(false);
    setNewEvent({ title: '', dateStr: format(new Date(), 'yyyy-MM-dd'), description: '' });
  };

  // --- Rendering Helpers ---
  const getEventStyle = (type: string) => {
    let badgeClass = '';
    if (type === 'return') {
      badgeClass = "bg-blue-900/40 text-blue-300 border-l-2 border-blue-700/50";
    } else if (type === 'release') {
      badgeClass = "bg-amber-900/40 text-amber-300 border-l-2 border-amber-700/50";
    } else if (type === 'finish_target' || type === 'target') {
      badgeClass = "bg-yellow-900/40 text-yellow-300 border-l-2 border-yellow-700/50";
    } else if (type === 'agenda') {
      badgeClass = "bg-purple-900/40 text-purple-300 border-l-2 border-purple-700/50";
    }
    return badgeClass;
  };

  const getEventIcon = (type: string) => {
    if (type === 'return') return '🟦';
    if (type === 'release') return '🟧';
    if (type === 'target' || type === 'finish_target') return '🟨';
    if (type === 'agenda') return '🟪';
    return '';
  };

  const renderEventPill = (ev: CalEvent) => (
    <div 
      key={ev.id} 
      onClick={(e) => handleEventAction(e, ev)}
      className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded truncate cursor-pointer hover:opacity-80 transition-opacity ${getEventStyle(ev.type)}`}
      title={`${getEventIcon(ev.type)} ${ev.title} (${ev.type})`}
    >
      <span className="mr-1">{getEventIcon(ev.type)}</span>
      <span className="font-medium">{ev.title}</span>
    </div>
  );

  return (
    <div className="w-full animate-in fade-in duration-500 flex flex-col gap-6 relative">
      
      {/* 1. HEADER & CONTROLS */}
      <div className="bg-[var(--color-brand-surface)] p-4 sm:p-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center justify-between w-full sm:w-auto gap-2 sm:gap-4">
            <h2 className="text-xl sm:text-2xl font-bold font-serif sm:w-48 truncate">
              {viewMode === 'week' 
                ? `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')}` 
                : format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-1 items-center bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg p-1 shrink-0">
              <button onClick={() => navigate(-1)} className="p-1.5 rounded-md hover:bg-[var(--color-brand-surface)] text-gray-500 hover:text-[var(--color-brand-text)] transition-colors"><ChevronLeft size={18} /></button>
              <button onClick={goToday} className="px-3 py-1 text-sm font-bold text-gray-500 hover:text-[var(--color-brand-text)] transition-colors">Today</button>
              <button onClick={() => navigate(1)} className="p-1.5 rounded-md hover:bg-[var(--color-brand-surface)] text-gray-500 hover:text-[var(--color-brand-text)] transition-colors"><ChevronRight size={18} /></button>
            </div>
          </div>
          
          <div className="flex bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg p-1 w-full sm:w-auto justify-between sm:justify-start">
            <button onClick={() => setViewMode('month')} className={`p-1.5 rounded-md transition-all flex items-center gap-2 px-3 ${viewMode === 'month' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}>
              <CalendarDays size={16} /> <span className="text-sm font-medium hidden sm:inline">Month</span>
            </button>
            <button onClick={() => setViewMode('week')} className={`p-1.5 rounded-md transition-all flex items-center gap-2 px-3 ${viewMode === 'week' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}>
              <CalendarRange size={16} /> <span className="text-sm font-medium hidden sm:inline">Week</span>
            </button>
            <button onClick={() => setViewMode('agenda')} className={`p-1.5 rounded-md transition-all flex items-center gap-2 px-3 ${viewMode === 'agenda' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}>
              <List size={16} /> <span className="text-sm font-medium hidden sm:inline">Agenda</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-brand-muted)]">
          <button onClick={() => setFilter('All')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${filter === 'All' ? 'bg-gray-800 text-white border-gray-800 dark:bg-white dark:text-gray-900 dark:border-white' : 'bg-transparent border-[var(--color-brand-muted)] text-gray-500'}`}>All Events</button>
          <button onClick={() => setFilter('Return')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${filter === 'Return' ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/60 dark:text-blue-100 dark:border-blue-700' : 'bg-transparent border-[var(--color-brand-muted)] text-gray-500'}`}>🟦 Return Due Dates</button>
          <button onClick={() => setFilter('Release')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${filter === 'Release' ? 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/60 dark:text-orange-100 dark:border-orange-700' : 'bg-transparent border-[var(--color-brand-muted)] text-gray-500'}`}>🟧 Release Dates</button>
          <button onClick={() => setFilter('Target')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${filter === 'Target' ? 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/60 dark:text-yellow-100 dark:border-yellow-700' : 'bg-transparent border-[var(--color-brand-muted)] text-gray-500'}`}>🟨 Target Finish Dates</button>
          <button onClick={() => setFilter('Agenda')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${filter === 'Agenda' ? 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/60 dark:text-purple-100 dark:border-purple-700' : 'bg-transparent border-[var(--color-brand-muted)] text-gray-500'}`}>🟪 Custom Agenda</button>
          
          <div className="ml-auto">
            <button 
              onClick={() => setIsCreatingEvent(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[var(--color-brand-accent)] text-white hover:opacity-90 transition-opacity shadow-sm"
            >
              <Plus size={14} /> Add Event
            </button>
          </div>
        </div>
      </div>

      {/* 2 & 3. VIEW RENDERS */}
      <div className="bg-[var(--color-brand-surface)] p-2 sm:p-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm min-h-[500px]">
        
        {/* MONTH / WEEK GRID */}
        {(viewMode === 'month' || viewMode === 'week') && (
          <div className="grid grid-cols-7 gap-1 sm:gap-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs sm:text-sm font-bold text-gray-500 uppercase pb-2 border-b border-[var(--color-brand-muted)]">
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day.charAt(0)}</span>
              </div>
            ))}
            
            {gridDays.map(date => {
              const dStr = format(date, 'yyyy-MM-dd');
              const events = allEvents.filter(e => e.dateStr === dStr && (filter === 'All' || filter.toLowerCase() === e.type));
              const isHabit = !!state.habitLogs?.[dStr] && state.habitLogs[dStr].amount > 0;
              const today = isToday(date);
              const isCurrentMonth = isSameMonth(date, currentDate);

              return (
                <div 
                  key={dStr} 
                  className={`min-h-[100px] sm:min-h-[140px] p-1 sm:p-2 rounded-xl border flex flex-col gap-1 transition-colors relative ${
                    today 
                      ? 'border-[var(--color-brand-accent)] bg-[var(--color-brand-accent)]/5' 
                      : !isCurrentMonth && viewMode === 'month'
                        ? 'border-transparent opacity-40 bg-gray-50 dark:bg-gray-900/20'
                        : 'border-[var(--color-brand-muted)] bg-[var(--color-brand-bg)]'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1 px-1">
                    <span className={`text-xs sm:text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${today ? 'bg-[var(--color-brand-accent)] text-white shadow-sm' : ''}`}>
                      {format(date, 'd')}
                    </span>
                    {isHabit && <CheckCircle2 size={14} className="text-green-500" title="Reading Habit Completed" />}
                  </div>
                  
                  <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                    {events.slice(0, 3).map(ev => renderEventPill(ev))}
                    {events.length > 3 && (
                      <button 
                        onClick={() => setActivePopover({ dateStr: dStr, events })}
                        className="text-[10px] sm:text-xs text-gray-500 font-bold hover:text-[var(--color-brand-accent)] text-left px-1 mt-1 flex items-center gap-1"
                      >
                        <MoreHorizontal size={12} /> {events.length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* AGENDA LIST */}
        {viewMode === 'agenda' && (
          <div className="flex flex-col gap-6">
            {gridDays.map(date => {
              const dStr = format(date, 'yyyy-MM-dd');
              const events = allEvents.filter(e => e.dateStr === dStr && (filter === 'All' || filter.toLowerCase() === e.type));
              if (events.length === 0) return null;
              
              return (
                <div key={dStr} className="flex flex-col sm:flex-row gap-4 relative">
                  <div className="w-24 shrink-0 flex flex-col pt-1">
                    <span className="text-xs font-bold text-gray-400 uppercase">{format(date, 'EEE')}</span>
                    <span className={`text-2xl font-black font-serif ${isToday(date) ? 'text-[var(--color-brand-accent)]' : ''}`}>{format(date, 'd')}</span>
                  </div>
                  <div className="flex-1 flex flex-col gap-3">
                    {events.map(ev => {
                      const diff = differenceInDays(ev.dateObj, new Date());
                      let diffStr = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff < 0 ? `${Math.abs(diff)} days ago` : `in ${diff} days`;

                      return (
                        <div key={ev.id} onClick={(e) => handleEventAction(e, ev)} className="flex gap-4 p-3 rounded-xl border border-[var(--color-brand-muted)] bg-[var(--color-brand-bg)] hover:border-[var(--color-brand-accent)] cursor-pointer transition-all shadow-sm group">
                          {ev.coverUrl ? (
                            <img src={ev.coverUrl} alt={ev.title} className="w-12 h-16 object-cover rounded shadow-sm shrink-0" />
                          ) : (
                            <div className="w-12 h-16 rounded bg-[var(--color-brand-muted)] flex items-center justify-center shrink-0">
                              <BookOpen size={20} className="text-gray-400" />
                            </div>
                          )}
                          <div className="flex flex-col justify-center">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full w-fit mb-1 ${getEventStyle(ev.type)}`}>
                              {getEventIcon(ev.type)} {ev.type.charAt(0).toUpperCase() + ev.type.slice(1)} {diffStr}
                            </span>
                            <span className="font-bold text-sm sm:text-base line-clamp-1 group-hover:text-[var(--color-brand-accent)] transition-colors">{ev.title}</span>
                            <span className="text-xs text-gray-500">{ev.author}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              );
            })}
            
            {gridDays.every(d => allEvents.filter(e => e.dateStr === format(d, 'yyyy-MM-dd') && (filter === 'All' || filter.toLowerCase() === e.type)).length === 0) && (
              <div className="text-center py-20 text-gray-400 flex flex-col items-center gap-3">
                <CalendarIcon size={48} className="opacity-20" />
                <p>No events scheduled for this period.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overflow Popover */}
      {activePopover && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setActivePopover(null)}>
          <div className="bg-[var(--color-brand-surface)] w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-[var(--color-brand-muted)] animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-[var(--color-brand-muted)] flex justify-between items-center bg-[var(--color-brand-bg)]">
              <h3 className="font-bold text-lg">{format(parseISO(activePopover.dateStr), 'MMMM d, yyyy')}</h3>
              <button onClick={() => setActivePopover(null)} className="p-1 hover:bg-[var(--color-brand-muted)] rounded-full transition-colors"><X size={20} /></button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto flex flex-col gap-2">
              {activePopover.events.map(ev => (
                <div key={ev.id} onClick={(e) => handleEventAction(e, ev)} className={`p-3 rounded-lg border cursor-pointer hover:opacity-80 transition-opacity flex flex-col gap-1 ${getEventStyle(ev.type)}`}>
                  <div className="text-xs font-bold uppercase tracking-wider opacity-70">{ev.type}</div>
                  <div className="font-medium text-sm flex items-center gap-2">
                    <span>{getEventIcon(ev.type)}</span> {ev.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {isCreatingEvent && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsCreatingEvent(false)}>
          <div className="bg-[var(--color-brand-surface)] w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-[var(--color-brand-muted)] animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-[var(--color-brand-muted)] flex justify-between items-center bg-[var(--color-brand-bg)]">
              <h3 className="font-bold text-lg font-serif">Create Agenda Event</h3>
              <button onClick={() => setIsCreatingEvent(false)} className="p-1 hover:bg-[var(--color-brand-muted)] rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateEvent} className="p-4 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-500">Event Title</label>
                <input 
                  type="text" 
                  required
                  value={newEvent.title} 
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})} 
                  className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)]"
                  placeholder="e.g. Book Club Meeting"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-500">Date</label>
                <input 
                  type="date" 
                  required
                  value={newEvent.dateStr} 
                  onChange={e => setNewEvent({...newEvent, dateStr: e.target.value})} 
                  className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-500">Description (Optional)</label>
                <textarea 
                  value={newEvent.description} 
                  onChange={e => setNewEvent({...newEvent, description: e.target.value})} 
                  className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] min-h-[80px]"
                  placeholder="Notes..."
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl font-bold bg-[var(--color-brand-accent)] text-white hover:opacity-90 transition-opacity">
                Save Event
              </button>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
}
