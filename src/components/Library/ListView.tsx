import { useState } from 'react';
import { Book } from '../../types';
import { StarRating, SpiceRating, ProgressControl, StatusQuickActions } from './Shared';
import { ChevronDown, ChevronUp, Edit2 } from 'lucide-react';

export default function ListView({ books, onBookClick }: { books: Book[], onBookClick: (id: string) => void }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (books.length === 0) {
    return <div className="text-center py-12 text-gray-500 bg-[var(--color-brand-surface)] rounded-2xl border border-[var(--color-brand-muted)]">No books match the selected filters.</div>;
  }

  return (
    <div className="space-y-4">
      {books.map(book => {
        const isExpanded = expandedId === book.id;
        
        return (
          <div key={book.id} className="bg-[var(--color-brand-surface)] rounded-2xl border border-[var(--color-brand-muted)] shadow-sm overflow-hidden flex flex-col transition-all duration-300">
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-5">
               {/* Cover Image */}
               <div 
                  className="relative shrink-0 w-24 h-36 sm:w-28 sm:h-44 rounded-md overflow-hidden shadow-md cursor-pointer group"
                  onClick={() => onBookClick(book.id)}
               >
                  <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                     <Edit2 size={20} />
                  </div>
               </div>

               {/* Core Info & Quick Actions */}
               <div className="flex-1 flex flex-col min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                     <div>
                        <h3 
                           className="font-bold text-lg sm:text-xl cursor-pointer hover:underline text-[var(--color-brand-text)] line-clamp-1" 
                           onClick={() => onBookClick(book.id)}
                        >
                           {book.title}
                        </h3>
                        <p className="text-sm text-gray-500 font-medium">{book.author}</p>
                     </div>
                     <StatusQuickActions book={book} />
                  </div>

                  {/* Ratings & Metadata Pills */}
                  <div className="flex flex-wrap items-center gap-4 mb-4 mt-auto">
                     <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Rating</span>
                        <StarRating book={book} />
                     </div>
                     <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Spice</span>
                        <SpiceRating book={book} />
                     </div>
                     <div className="flex gap-2 ml-auto">
                        {book.meta.genre && (
                           <span className="px-2 py-1 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-[10px] font-bold text-gray-600 dark:text-gray-300 uppercase">
                              {book.meta.genre}
                           </span>
                        )}
                        {book.meta.format && (
                           <span className="px-2 py-1 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-[10px] font-bold text-gray-600 dark:text-gray-300 uppercase">
                              {book.meta.format}
                           </span>
                        )}
                     </div>
                  </div>

                  {/* Progress Driver */}
                  <div className="bg-[var(--color-brand-bg)] rounded-xl p-3 border border-[var(--color-brand-muted)]">
                     <ProgressControl book={book} />
                  </div>
               </div>
            </div>

            {/* Expandable Footer */}
            <div className="border-t border-[var(--color-brand-muted)]">
               <button 
                  onClick={() => setExpandedId(isExpanded ? null : book.id)}
                  className="w-full px-4 py-2 flex items-center justify-center gap-1 text-xs font-bold text-gray-500 hover:bg-[var(--color-brand-bg)] transition-colors"
               >
                  {isExpanded ? <><ChevronUp size={14}/> Hide Details</> : <><ChevronDown size={14}/> View More Details</>}
               </button>
               
               {isExpanded && (
                  <div className="p-4 sm:p-5 bg-[var(--color-brand-bg)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm animate-in slide-in-from-top-2">
                     <div>
                        <span className="block text-[10px] uppercase text-gray-500 font-bold">Start Date</span>
                        <span className="font-medium">{book.dates.start || '-'}</span>
                     </div>
                     <div>
                        <span className="block text-[10px] uppercase text-gray-500 font-bold">Finish Date</span>
                        <span className="font-medium">{book.dates.finish || '-'}</span>
                     </div>
                     <div>
                        <span className="block text-[10px] uppercase text-gray-500 font-bold">Series</span>
                        <span className="font-medium">{book.meta.series ? `${book.meta.series.name} #${book.meta.series.index}` : '-'}</span>
                     </div>
                     <div>
                        <span className="block text-[10px] uppercase text-gray-500 font-bold">Source</span>
                        <span className="font-medium">{book.meta.source || '-'}</span>
                     </div>
                     {book.notes && (
                        <div className="col-span-2 sm:col-span-4 mt-2">
                           <span className="block text-[10px] uppercase text-gray-500 font-bold">Notes</span>
                           <p className="text-sm italic text-gray-600 dark:text-gray-300 mt-1">"{book.notes}"</p>
                        </div>
                     )}
                  </div>
               )}
            </div>
          </div>
        )
      })}
    </div>
  );
}
