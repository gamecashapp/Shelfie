import { useState } from 'react';
import { Star, Flame, CheckCircle2, Play, XCircle, Bookmark, Plus } from 'lucide-react';
import { useStore } from '../../StoreContext';
import { Book, BookStatus } from '../../types';

export function StarRating({ book }: { book: Book }) {
  const { updateBook } = useStore();
  const [hover, setHover] = useState<number | null>(null);

  const handleMove = (e: React.MouseEvent, index: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isHalf = e.clientX - rect.left < rect.width / 2;
    setHover(index + (isHalf ? 0.5 : 1));
  };

  const val = hover !== null ? hover : book.ratings.star;

  return (
    <div className="flex gap-0.5" onMouseLeave={() => setHover(null)}>
      {[0, 1, 2, 3, 4].map(i => {
        const fillPercent = Math.max(0, Math.min(100, (val - i) * 100));
        return (
          <div 
            key={i} 
            className="relative cursor-pointer w-5 h-5 text-gray-300 dark:text-gray-600"
            onMouseMove={(e) => handleMove(e, i)}
            onClick={() => updateBook(book.id, { ratings: { ...book.ratings, star: hover || 0 } })}
            title={`Rate ${hover || val} stars`}
          >
            <Star size={20} className="absolute inset-0" />
            <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ width: `${fillPercent}%` }}>
              <Star size={20} className="fill-yellow-500 text-yellow-500" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SpiceRating({ book }: { book: Book }) {
  const { updateBook } = useStore();
  const [hover, setHover] = useState<number | null>(null);
  const val = hover !== null ? hover : book.ratings.spice;

  return (
    <div className="flex gap-0.5" onMouseLeave={() => setHover(null)}>
      {[0, 1, 2, 3, 4].map(i => (
         <div 
            key={i} 
            className="cursor-pointer"
            onMouseEnter={() => setHover(i + 1)}
            onClick={() => updateBook(book.id, { ratings: { ...book.ratings, spice: i + 1 } })}
            title={`Spice level ${i + 1}`}
         >
            <Flame size={18} className={i < val ? "fill-red-500 text-red-500" : "text-gray-300 dark:text-gray-600"} />
         </div>
      ))}
    </div>
  );
}

export function ProgressControl({ book }: { book: Book }) {
  const { updateBook } = useStore();
  const [val, setVal] = useState(book.progress.current);
  const [showBurst, setShowBurst] = useState(false);

  const handleCommit = (newVal: number) => {
    let newStatus = book.status;
    let finishDate = book.dates.finish;
    
    if (newVal >= book.progress.total && book.progress.total > 0 && book.status !== 'Completed') {
       newStatus = 'Completed';
       finishDate = new Date().toISOString().split('T')[0];
       setShowBurst(true);
       setTimeout(() => setShowBurst(false), 2000);
    } else if (newVal > 0 && newVal < book.progress.total && book.status === 'To Be Read') {
       newStatus = 'Reading Now';
    }
    updateBook(book.id, {
       progress: { ...book.progress, current: newVal },
       status: newStatus,
       dates: { ...book.dates, finish: finishDate }
    });
  };

  const percent = book.progress.total > 0 ? Math.round((val / book.progress.total) * 100) : 0;

  return (
    <div className="relative flex flex-col gap-2 w-full">
      {showBurst && (
         <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <CheckCircle2 size={48} className="text-green-500 animate-[ping_0.75s_ease-out_1]" />
         </div>
      )}
      <div className="flex justify-between text-xs font-medium">
         <span>{val} / {book.progress.total || '?'} {book.progress.unit}</span>
         <span className="text-[var(--color-brand-accent)]">{percent}%</span>
      </div>
      <input 
         type="range" 
         min="0" 
         max={book.progress.total || 100} 
         value={val}
         onChange={e => setVal(Number(e.target.value))}
         onMouseUp={() => handleCommit(val)}
         onTouchEnd={() => handleCommit(val)}
         className="w-full h-1.5 bg-[var(--color-brand-muted)] rounded-full appearance-none outline-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--color-brand-accent)]"
      />
      <div className="flex gap-2 mt-1">
         <button 
           onClick={() => { const n = Math.min(val + 10, book.progress.total || 100); setVal(n); handleCommit(n); }}
           className="text-[10px] flex items-center gap-1 px-2 py-1 bg-[var(--color-brand-surface)] border border-[var(--color-brand-muted)] rounded hover:bg-[var(--color-brand-bg)] hover:border-[var(--color-brand-accent)] transition-colors shadow-sm"
         >
           <Plus size={10}/> 10 {book.progress.unit === 'pages' ? 'pgs' : 'min'}
         </button>
      </div>
    </div>
  );
}

export function StatusQuickActions({ book }: { book: Book }) {
   const { updateBook } = useStore();
   const setStatus = (s: BookStatus) => updateBook(book.id, { status: s });
   
   return (
      <div className="flex flex-wrap gap-2">
         {book.status !== 'Reading Now' && book.status !== 'Completed' && (
            <button onClick={(e) => { e.stopPropagation(); setStatus('Reading Now'); }} className="text-xs flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded border border-blue-200 dark:border-blue-800 hover:opacity-80 transition-opacity">
               <Play size={12} className="fill-current"/> Start Reading
            </button>
         )}
         {book.status !== "Didn't Finish" && book.status !== 'Completed' && book.status !== 'To Be Read' && (
            <button onClick={(e) => { e.stopPropagation(); setStatus("Didn't Finish"); }} className="text-xs flex items-center gap-1 px-2 py-1 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300 rounded border border-red-200 dark:border-red-800 hover:opacity-80 transition-opacity">
               <XCircle size={12}/> Mark DNF
            </button>
         )}
         {book.status !== 'To Be Read' && book.status !== 'Completed' && (
            <button onClick={(e) => { e.stopPropagation(); setStatus("To Be Read"); }} className="text-xs flex items-center gap-1 px-2 py-1 bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300 rounded border border-gray-200 dark:border-gray-700 hover:opacity-80 transition-opacity">
               <Bookmark size={12} className="fill-current"/> Move to TBR
            </button>
         )}
         {book.status === 'Completed' && (
            <div className="text-xs flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300 rounded border border-green-200 dark:border-green-800">
               <CheckCircle2 size={12} /> Finished
            </div>
         )}
      </div>
   )
}
