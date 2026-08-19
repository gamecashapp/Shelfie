import { useState } from 'react';
import { Book } from '../../types';

export default function ShelvesView({ books, onBookClick }: { books: Book[], onBookClick: (id: string) => void }) {
  const [groupBy, setGroupBy] = useState<'status' | 'genre' | 'format' | 'star'>('status');

  const groups = books.reduce((acc, book) => {
     let key = 'Unknown';
     if (groupBy === 'status') key = book.status;
     else if (groupBy === 'genre') key = book.meta.genre || 'Uncategorized';
     else if (groupBy === 'format') key = book.meta.format || 'Uncategorized';
     else if (groupBy === 'star') key = book.ratings.star > 0 ? `${Math.floor(book.ratings.star)} Stars` : 'Unrated';
     
     if (!acc[key]) acc[key] = [];
     acc[key].push(book);
     return acc;
  }, {} as Record<string, Book[]>);

  // Sorting the groups slightly so they appear in a somewhat logical order
  const orderedGroups = Object.entries(groups).sort(([a], [b]) => {
     if (groupBy === 'status') {
        const order = ['Reading Now', 'To Be Read', 'Completed', "Didn't Finish"];
        return (order.indexOf(a) !== -1 ? order.indexOf(a) : 99) - (order.indexOf(b) !== -1 ? order.indexOf(b) : 99);
     }
     if (groupBy === 'star') return b.localeCompare(a); // 5 stars first
     return a.localeCompare(b);
  });

  return (
     <div className="space-y-12 animate-in fade-in duration-500">
        <div className="flex justify-end sticky top-0 z-30 bg-[var(--color-brand-bg)]/80 backdrop-blur pb-4 pt-2 -mt-2">
           <select 
              value={groupBy} 
              onChange={e => setGroupBy(e.target.value as any)}
              className="bg-[var(--color-brand-surface)] border border-[var(--color-brand-accent)] rounded-lg px-4 py-2 text-sm font-bold outline-none shadow-sm cursor-pointer"
           >
              <option value="status">Group by Status</option>
              <option value="genre">Group by Genre</option>
              <option value="format">Group by Format</option>
              <option value="star">Group by Rating</option>
           </select>
        </div>
        
        {orderedGroups.length === 0 && (
           <div className="text-center py-12 text-gray-500 bg-[var(--color-brand-surface)] rounded-2xl border border-[var(--color-brand-muted)]">No books match the selected filters.</div>
        )}

        {orderedGroups.map(([groupName, shelfBooks]) => (
           <div key={groupName} className="relative">
             <h3 className="text-xl font-serif font-bold mb-6 pl-4 border-l-4 border-[var(--color-brand-accent)]">{groupName}</h3>
             <div className="flex flex-wrap gap-x-1 sm:gap-x-2 gap-y-8 items-end px-4 pb-4 border-b-8 border-[#8B5A2B] dark:border-[#4A3219] shadow-[0_10px_10px_-5px_rgba(0,0,0,0.3)] min-h-[160px]">
               {shelfBooks.map(book => (
                 <div 
                   key={book.id} 
                   onClick={() => onBookClick(book.id)}
                   className="cursor-pointer hover:-translate-y-3 transition-transform duration-300 relative group"
                 >
                   <img src={book.coverUrl} alt={book.title} className="w-16 h-24 sm:w-24 sm:h-36 object-cover shadow-[2px_0_5px_rgba(0,0,0,0.3)] rounded-sm group-hover:shadow-[4px_0_15px_rgba(0,0,0,0.4)]" />
                   
                   {/* Spine simulation details */}
                   <div className="absolute inset-y-0 left-0 w-1 bg-white/20"></div>
                   <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20"></div>

                   {/* Title tooltip on hover */}
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-max max-w-[180px] bg-black/90 backdrop-blur-sm text-white text-[10px] p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-xl">
                     <p className="font-bold truncate">{book.title}</p>
                     <p className="text-gray-300 truncate">{book.author}</p>
                     <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black/90 rotate-45"></div>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        ))}
     </div>
  );
}
