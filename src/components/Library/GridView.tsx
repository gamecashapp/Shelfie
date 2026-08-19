import { Book } from '../../types';
import { Flame, Plus, Play, Check } from 'lucide-react';
import { useStore } from '../../StoreContext';

export default function GridView({ books, onBookClick }: { books: Book[], onBookClick: (id: string) => void }) {
  const { updateBook } = useStore();

  const handleQuickAction = (e: React.MouseEvent, book: Book) => {
     e.stopPropagation();
     if (book.status === 'Reading Now') {
        const add = book.progress.unit === 'pages' ? 10 : 15;
        const next = Math.min(book.progress.current + add, book.progress.total || 100);
        updateBook(book.id, { 
           progress: { ...book.progress, current: next },
           status: (book.progress.total && next >= book.progress.total) ? 'Completed' : 'Reading Now',
           dates: { ...book.dates, finish: (book.progress.total && next >= book.progress.total) ? new Date().toISOString().split('T')[0] : book.dates.finish }
        });
     } else if (book.status === 'To Be Read') {
        updateBook(book.id, { status: 'Reading Now' });
     }
  };

  if (books.length === 0) {
    return <div className="text-center py-12 text-gray-500 bg-[var(--color-brand-surface)] rounded-2xl border border-[var(--color-brand-muted)]">No books match the selected filters.</div>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
      {books.map(book => {
        const percent = book.progress.total ? Math.min(100, Math.max(0, (book.progress.current / book.progress.total) * 100)) : 0;
        
        return (
          <div key={book.id} className="relative group cursor-pointer animate-in fade-in zoom-in-95 duration-300" onClick={() => onBookClick(book.id)}>
            <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-md group-hover:shadow-xl transition-all group-hover:-translate-y-1 group-hover:ring-2 ring-[var(--color-brand-accent)] ring-offset-2 ring-offset-[var(--color-brand-bg)]">
               <img src={book.coverUrl} className="w-full h-full object-cover" alt={book.title} />
               
               {/* Overlay badges */}
               <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
                  {book.status === 'Reading Now' && (
                     <div className="w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center relative shadow-sm">
                        <svg className="w-full h-full -rotate-90 absolute inset-0" viewBox="0 0 36 36">
                           <circle cx="18" cy="18" r="14" fill="none" className="stroke-white/20" strokeWidth="3" />
                           <circle 
                              cx="18" cy="18" r="14" fill="none" 
                              className="stroke-[var(--color-brand-accent)] transition-all duration-500 ease-out" 
                              strokeWidth="3" 
                              strokeDasharray={`${percent * 0.8796} 88`} 
                           />
                        </svg>
                        <span className="text-[9px] font-bold text-white z-10">{Math.round(percent)}%</span>
                     </div>
                  )}
                  {book.status === 'Completed' && (
                     <div className="w-7 h-7 rounded-full bg-green-500/90 backdrop-blur flex items-center justify-center shadow-sm">
                        <Check size={14} className="text-white" />
                     </div>
                  )}
                  {book.ratings.spice > 0 && (
                     <div className="bg-black/60 backdrop-blur rounded-full px-1.5 py-0.5 flex items-center gap-0.5 text-xs text-red-400 shadow-sm mt-1">
                        <Flame size={10} className="fill-red-400" /> {book.ratings.spice}
                     </div>
                  )}
               </div>

               {/* Hover Action */}
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  {(book.status === 'Reading Now' || book.status === 'To Be Read') && (
                     <button 
                        onClick={(e) => handleQuickAction(e, book)}
                        className="bg-[var(--color-brand-accent)] text-white px-3 py-2 rounded-full text-xs font-bold shadow-lg transform hover:scale-105 transition-transform flex items-center gap-1.5"
                     >
                        {book.status === 'To Be Read' ? <><Play size={12} className="fill-current"/> Start Book</> : <><Plus size={12}/> {book.progress.unit === 'pages' ? '10 pages' : '15 mins'}</>}
                     </button>
                  )}
                  {book.status !== 'Reading Now' && book.status !== 'To Be Read' && (
                     <span className="bg-white/20 text-white backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold">View Details</span>
                  )}
               </div>
            </div>
            
            <div className="mt-2.5 px-0.5">
               <h3 className="font-bold text-sm line-clamp-1 leading-tight text-[var(--color-brand-text)]">{book.title}</h3>
               <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{book.author}</p>
            </div>
          </div>
        )
      })}
    </div>
  );
}
