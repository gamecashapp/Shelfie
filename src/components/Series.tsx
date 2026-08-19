import { useMemo } from 'react';
import { useStore } from '../StoreContext';
import { Layers, BookOpen, CheckCircle2, ChevronRight, Bookmark } from 'lucide-react';

export default function Series({ onBookClick }: { onBookClick: (id: string) => void }) {
  const { state } = useStore();

  const seriesMap = useMemo(() => {
    const map = new Map<string, { total: number, books: any[] }>();
    
    state.books.forEach(b => {
      if (b.meta.series?.name) {
        if (!map.has(b.meta.series.name)) {
          map.set(b.meta.series.name, { total: b.meta.series.total || 0, books: [] });
        }
        const seriesData = map.get(b.meta.series.name)!;
        seriesData.books.push(b);
        // Ensure we always have the max known total for the series
        if (b.meta.series.total && b.meta.series.total > seriesData.total) {
          seriesData.total = b.meta.series.total;
        }
      }
    });

    // Sort books within each series by index
    for (const [_, data] of map.entries()) {
      data.books.sort((a, b) => (a.meta.series.index || 0) - (b.meta.series.index || 0));
    }

    return map;
  }, [state.books]);

  if (seriesMap.size === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <Layers size={64} className="text-[var(--color-brand-muted)] mb-4" />
        <h2 className="text-2xl font-bold font-serif mb-2">No Series Tracked</h2>
        <p className="text-gray-500 max-w-sm">When you add books that belong to a series, they will automatically be grouped and tracked here.</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 pb-20 md:pb-0">
      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight font-serif text-[var(--color-brand-accent)] mb-2">Series Tracking</h1>
        <p className="text-gray-500">Track your progress across epic sagas and multi-book collections.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from(seriesMap.entries()).map(([seriesName, data]) => {
          const completedCount = data.books.filter(b => b.status === 'Completed').length;
          const displayTotal = Math.max(data.total, data.books.length);
          const progressPercent = displayTotal > 0 ? Math.round((completedCount / displayTotal) * 100) : 0;
          
          return (
            <div key={seriesName} className="bg-[var(--color-brand-surface)] border border-[var(--color-brand-muted)] rounded-2xl overflow-hidden shadow-sm flex flex-col">
              {/* Header */}
              <div className="p-5 border-b border-[var(--color-brand-muted)] bg-[var(--color-brand-accent)]/5">
                <div className="flex justify-between items-start mb-3">
                  <h2 className="text-xl font-bold tracking-tight font-serif">{seriesName}</h2>
                  <span className="bg-[var(--color-brand-accent)] text-white text-xs font-bold px-2 py-1 rounded-md whitespace-nowrap">
                    {completedCount} / {displayTotal} Read
                  </span>
                </div>
                {/* Progress Bar */}
                <div className="h-2 w-full bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[var(--color-brand-accent)] rounded-full transition-all duration-1000"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Book List */}
              <div className="p-3 flex-1 flex flex-col gap-2">
                {data.books.map(book => (
                  <button 
                    key={book.id} 
                    onClick={() => onBookClick(book.id)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--color-brand-muted)] transition-colors text-left group w-full"
                  >
                    <div className="w-10 h-14 shrink-0 rounded bg-[var(--color-brand-muted)] shadow-sm overflow-hidden flex items-center justify-center relative">
                      {book.coverUrl ? (
                        <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen size={16} className="text-gray-400" />
                      )}
                      {book.status === 'Completed' && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                          <CheckCircle2 size={16} className="text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-gray-400 w-5">#{book.meta.series.index}</span>
                        <h4 className="font-bold text-sm truncate group-hover:text-[var(--color-brand-accent)] transition-colors">{book.title}</h4>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`px-1.5 py-0.5 rounded font-medium ${
                          book.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          book.status === 'Reading Now' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          book.status === 'Wishlist' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                          'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {book.status}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 opacity-0 group-hover:opacity-100 group-hover:-translate-x-1 transition-all" />
                  </button>
                ))}

                {data.books.length < displayTotal && (
                  <div className="p-3 text-center border border-dashed border-[var(--color-brand-muted)] rounded-xl mt-2 text-sm text-gray-500 flex items-center justify-center gap-2 bg-gray-50/50 dark:bg-gray-900/20">
                    <Bookmark size={14} className="text-[var(--color-brand-accent)] opacity-60" />
                    <span>{displayTotal - data.books.length} unlogged books in series</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
