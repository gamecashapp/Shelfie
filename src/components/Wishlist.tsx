import { useStore } from '../StoreContext';
import { ShoppingCart, ExternalLink, Calendar } from 'lucide-react';

export default function Wishlist({ onBookClick }: { onBookClick: (id: string) => void }) {
  const { state, updateBook } = useStore();
  const wishlist = state.books.filter(b => b.status === 'Wishlist');

  const totalCost = wishlist.reduce((acc, b) => acc + (b.economics?.cost || 0), 0);

  const markPurchased = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    updateBook(id, { status: 'To Be Read' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-serif">Wishlist</h2>
          <p className="text-gray-500 text-sm">Books you want to buy or borrow next.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider">Total Value</div>
          <div className="text-3xl font-black text-[var(--color-brand-accent)]">${totalCost.toFixed(2)}</div>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Your wishlist is empty.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(book => (
            <div 
              key={book.id}
              onClick={() => onBookClick(book.id)}
              className="bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm hover:shadow-md transition-shadow cursor-pointer flex gap-4"
            >
              <img src={book.coverUrl} alt={book.title} className="w-24 h-36 object-cover rounded-lg shadow-sm" />
              
              <div className="flex-1 flex flex-col">
                <h3 className="font-bold line-clamp-2 leading-tight mb-1">{book.title}</h3>
                <p className="text-sm text-gray-500 mb-2">{book.author}</p>
                
                <div className="mt-auto space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span>${book.economics?.cost?.toFixed(2) || '0.00'}</span>
                    {book.dates.publishDate && (
                      <span className="flex items-center gap-1 text-xs text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full dark:bg-orange-900/40 dark:text-orange-300">
                        <Calendar size={12} /> {book.dates.publishDate}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => markPurchased(e, book.id)}
                      className="flex-1 py-1.5 bg-[var(--color-brand-accent)] text-white rounded-lg text-xs font-bold hover:bg-opacity-90 transition-colors flex justify-center items-center gap-1"
                    >
                      <ShoppingCart size={14} /> Buy
                    </button>
                    {book.economics?.buyUrl && (
                      <a 
                        href={book.economics.buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg hover:bg-[var(--color-brand-muted)] transition-colors flex items-center justify-center"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
