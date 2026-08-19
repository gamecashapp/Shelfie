import { useStore } from '../StoreContext';
import { X, Save, Trash2, Star, Flame, Calendar, DollarSign, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Book, BookStatus, BookFormat, BookSource, BookPriority } from '../types';
import ImageUploader from './ImageUploader';

const emptyBook = (): Book => ({
  id: crypto.randomUUID(),
  title: '',
  author: '',
  coverUrl: '',
  status: 'To Be Read',
  progress: {
    current: 0,
    total: 0,
    unit: 'pages'
  },
  ratings: {
    star: 0,
    spice: 0
  },
  meta: {
    genre: '',
    subGenre: '',
    format: 'Physical',
    priority: 'Interested',
    source: 'Owned - Purchased'
  },
  dates: {},
  economics: {
    cost: 0,
  },
  notes: ''
});

export default function BookDrawer({ bookId, onClose }: { bookId: string, onClose: () => void }) {
  const { state, updateBook, addBook, deleteBook } = useStore();
  const isNew = bookId === 'new';
  const existingBook = state.books.find(b => b.id === bookId);
  
  const [editedBook, setEditedBook] = useState<Book>(emptyBook());
  const [pendingCoverBlob, setPendingCoverBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!isNew && existingBook) {
      setEditedBook(JSON.parse(JSON.stringify(existingBook)));
    } else if (isNew) {
      setEditedBook(emptyBook());
    }
  }, [bookId, existingBook, isNew]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isNew && !existingBook) return null;

  const handleSave = async () => {
    if (!editedBook.title.trim() || !editedBook.author.trim()) {
      alert("Title and Author are required.");
      return;
    }
    
    let finalBook = { ...editedBook };
    
    // Auto-complete logic
    if (finalBook.progress.total > 0 && finalBook.progress.current >= finalBook.progress.total && finalBook.status !== 'Completed') {
      finalBook.status = 'Completed';
      const today = new Date().toISOString().split('T')[0];
      if (!finalBook.dates.finish) {
        finalBook.dates.finish = today;
      }
      // Reaching 100% converts active Target Finish to Completed, so clear the target
      finalBook.dates.targetFinish = undefined;
    }

    // Convert Blob to base64 for persistent storage in localStorage
    if (pendingCoverBlob) {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(pendingCoverBlob);
      });
      finalBook.coverUrl = base64;
    }

    if (isNew) {
      addBook(finalBook);
    } else {
      updateBook(finalBook.id, finalBook);
    }
    onClose();
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${editedBook.title}"?`)) {
      deleteBook(editedBook.id);
      onClose();
    }
  };

  const updateField = (path: string[], value: any) => {
    setEditedBook(prev => {
      const copy = { ...prev };
      let current: any = copy;
      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) current[path[i]] = {};
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return copy;
    });
  };

  // State Transition Automations
  const handleStatusChange = (newStatus: BookStatus) => {
    const today = new Date().toISOString().split('T')[0];
    let updates = { status: newStatus } as Partial<Book>;
    
    if (newStatus === 'Completed') {
       updates.progress = { ...editedBook.progress, current: editedBook.progress.total || editedBook.progress.current };
       if (!editedBook.dates.finish) {
          updates.dates = { ...editedBook.dates, finish: today };
       }
    } else if (newStatus === 'Reading Now') {
       if (!editedBook.dates.start) {
          updates.dates = { ...editedBook.dates, start: today };
       }
    }
    
    setEditedBook(prev => ({ ...prev, ...updates }));
  };

  const percent = editedBook.progress.total > 0 
    ? Math.round((editedBook.progress.current / editedBook.progress.total) * 100)
    : 0;

  // Star Rating Interaction
  const handleStarClick = (e: React.MouseEvent, index: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isHalf = e.clientX - rect.left < rect.width / 2;
    updateField(['ratings', 'star'], index + (isHalf ? 0.5 : 1));
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-[var(--color-brand-surface)] z-50 shadow-2xl border-l border-[var(--color-brand-muted)] flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-brand-muted)] bg-[var(--color-brand-bg)]">
          <h2 className="font-bold text-xl">{isNew ? 'Add New Book' : 'Edit Book'}</h2>
          <div className="flex items-center gap-2">
            {!isNew && (
               <button onClick={handleDelete} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors" title="Delete Book">
                 <Trash2 size={20} />
               </button>
            )}
            <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--color-brand-muted)] transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[var(--color-brand-surface)]">
          
          {/* Cover & Core Info */}
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="shrink-0 space-y-3">
              <ImageUploader 
                currentImageUrl={editedBook.coverUrl} 
                onUpload={(data) => {
                  setPendingCoverBlob(data.blob);
                  updateField(['coverUrl'], data.localUrl);
                }} 
              />
            </div>
            
            <div className="flex-1 space-y-4">
              <div>
                 <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Title *</label>
                 <input 
                   type="text" value={editedBook.title} onChange={e => updateField(['title'], e.target.value)}
                   className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] font-medium"
                   placeholder="Book title"
                 />
              </div>
              <div>
                 <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Author *</label>
                 <input 
                   type="text" value={editedBook.author} onChange={e => updateField(['author'], e.target.value)}
                   className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)]"
                   placeholder="Author name"
                 />
              </div>
            </div>
          </div>

          <hr className="border-[var(--color-brand-muted)]" />

          {/* Status & Format */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
               <div>
                  <label className="text-xs font-bold uppercase text-gray-500 mb-2 block">Status</label>
                  <div className="flex flex-wrap gap-2">
                     {(['To Be Read', 'Reading Now', 'Completed', "Didn't Finish", 'Wishlist'] as BookStatus[]).map(s => (
                        <button 
                           key={s}
                           onClick={() => handleStatusChange(s)}
                           className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${editedBook.status === s ? 'bg-[var(--color-brand-accent)] text-white border-[var(--color-brand-accent)]' : 'bg-[var(--color-brand-bg)] border-[var(--color-brand-muted)] text-gray-500 hover:border-[var(--color-brand-accent)] hover:text-[var(--color-brand-text)]'}`}
                        >
                           {s}
                        </button>
                     ))}
                  </div>
               </div>
               
               <div className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-end mb-2">
                     <label className="text-xs font-bold uppercase text-gray-500">Progress</label>
                     <span className="text-sm font-bold text-[var(--color-brand-accent)]">{Math.min(100, percent)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <input type="number" min="0" value={editedBook.progress.current} onChange={e => updateField(['progress', 'current'], parseInt(e.target.value)||0)} className="w-16 bg-[var(--color-brand-surface)] border border-[var(--color-brand-muted)] rounded px-2 py-1 text-sm outline-none text-center focus:border-[var(--color-brand-accent)]" />
                     <span className="text-gray-400 font-medium">/</span>
                     <input type="number" min="0" value={editedBook.progress.total} onChange={e => updateField(['progress', 'total'], parseInt(e.target.value)||0)} className="w-16 bg-[var(--color-brand-surface)] border border-[var(--color-brand-muted)] rounded px-2 py-1 text-sm outline-none text-center focus:border-[var(--color-brand-accent)]" />
                     <select value={editedBook.progress.unit} onChange={e => updateField(['progress', 'unit'], e.target.value)} className="bg-transparent text-sm font-bold outline-none text-gray-600 dark:text-gray-300">
                        <option value="pages">Pages</option>
                        <option value="minutes">Mins</option>
                     </select>
                  </div>
               </div>
             </div>

             <div className="space-y-4">
               <div>
                 <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Format</label>
                 <select value={editedBook.meta.format} onChange={e => updateField(['meta', 'format'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-brand-accent)]">
                   <option value="Physical">Physical</option>
                   <option value="Digital">Digital</option>
                   <option value="Audio">Audio</option>
                 </select>
               </div>
               <div>
                 <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Source</label>
                 <select value={editedBook.meta.source} onChange={e => updateField(['meta', 'source'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-brand-accent)]">
                   <option value="Owned - Purchased">Owned - Purchased</option>
                   <option value="Owned - Gift">Owned - Gift</option>
                   <option value="Borrowed - Library">Borrowed - Library</option>
                   <option value="Borrowed - Friend">Borrowed - Friend</option>
                 </select>
               </div>
               <div>
                 <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Priority</label>
                 <select value={editedBook.meta.priority} onChange={e => updateField(['meta', 'priority'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-brand-accent)]">
                   <option value="Must-read">Must-read</option>
                   <option value="Interested">Interested</option>
                   <option value="Maybe">Maybe</option>
                 </select>
               </div>
             </div>
          </div>

          <hr className="border-[var(--color-brand-muted)]" />

          {/* Interactive Ratings */}
          <div>
             <label className="text-xs font-bold uppercase text-gray-500 mb-3 block">Ratings</label>
             <div className="flex flex-wrap items-center gap-8 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-xl p-4 shadow-sm">
                <div>
                   <div className="text-[10px] uppercase text-gray-500 font-bold mb-1">Overall</div>
                   <div className="flex gap-0.5">
                     {[0, 1, 2, 3, 4].map(i => {
                       const val = editedBook.ratings.star;
                       const fillPercent = Math.max(0, Math.min(100, (val - i) * 100));
                       return (
                         <div key={i} className="relative cursor-pointer w-6 h-6 text-gray-300 dark:text-gray-600" onClick={(e) => handleStarClick(e, i)}>
                           <Star size={24} className="absolute inset-0" />
                           <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ width: `${fillPercent}%` }}>
                             <Star size={24} className="fill-yellow-500 text-yellow-500" />
                           </div>
                         </div>
                       );
                     })}
                     <span className="ml-2 font-bold w-6">{editedBook.ratings.star.toFixed(1)}</span>
                   </div>
                </div>

                <div className="w-px h-8 bg-[var(--color-brand-muted)] hidden sm:block"></div>

                <div>
                   <div className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">Spice</div>
                   <div className="flex gap-1 items-center">
                     {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="cursor-pointer" onClick={() => updateField(['ratings', 'spice'], i === editedBook.ratings.spice ? 0 : i)}>
                           <Flame size={22} className={i <= editedBook.ratings.spice ? "fill-red-500 text-red-500" : "text-gray-300 dark:text-gray-600"} />
                        </div>
                     ))}
                     <span className="ml-2 font-bold text-red-500 w-4">{editedBook.ratings.spice}</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Categorization & Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Genre</label>
                  <input type="text" value={editedBook.meta.genre} onChange={e => updateField(['meta', 'genre'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" placeholder="e.g. Sci-Fi, Fantasy..." />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Sub-Genre</label>
                  <input type="text" value={editedBook.meta.subGenre} onChange={e => updateField(['meta', 'subGenre'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" placeholder="e.g. Cyberpunk..." />
                </div>
             </div>
             
             <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Series Name</label>
                  <input type="text" value={editedBook.meta.series?.name || ''} onChange={e => updateField(['meta', 'series', 'name'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" placeholder="Name of series..." />
                </div>
                <div className="flex gap-2">
                   <div className="flex-1">
                     <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Index #</label>
                     <input type="number" min="0" value={editedBook.meta.series?.index || ''} onChange={e => updateField(['meta', 'series', 'index'], parseInt(e.target.value)||0)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" />
                   </div>
                   <div className="flex-1">
                     <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Total In Series</label>
                     <input type="number" min="0" value={editedBook.meta.series?.total || ''} onChange={e => updateField(['meta', 'series', 'total'], parseInt(e.target.value)||0)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" />
                   </div>
                </div>
             </div>
          </div>

          <hr className="border-[var(--color-brand-muted)]" />

           {/* Timeline & Economics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-[var(--color-brand-text)] flex items-center gap-1"><Calendar size={14} className="text-[var(--color-brand-accent)]"/> Timeline</h4>
                <div className="grid grid-cols-2 gap-3">
                   <div>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Start Date</label>
                      <input type="date" value={editedBook.dates.start || ''} onChange={e => updateField(['dates', 'start'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-xs px-2 py-1.5 outline-none focus:border-[var(--color-brand-accent)]" />
                   </div>
                   <div>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Finish Date</label>
                      <input type="date" value={editedBook.dates.finish || ''} onChange={e => updateField(['dates', 'finish'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-xs px-2 py-1.5 outline-none focus:border-[var(--color-brand-accent)]" />
                   </div>
                   <div>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Target Finish</label>
                      <input type="date" value={editedBook.dates.targetFinish || ''} onChange={e => updateField(['dates', 'targetFinish'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-xs px-2 py-1.5 outline-none focus:border-[var(--color-brand-accent)]" />
                   </div>
                   <div className={`transition-all duration-300 ${editedBook.meta.source.includes('Borrowed') ? 'ring-2 ring-[var(--color-brand-accent)] rounded p-1.5 -m-1.5 bg-[var(--color-brand-accent)]/5' : ''}`}>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Return Date</label>
                      <input type="date" value={editedBook.dates.returnDate || ''} onChange={e => updateField(['dates', 'returnDate'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-xs px-2 py-1.5 outline-none focus:border-[var(--color-brand-accent)]" />
                   </div>
                   <div className="col-span-2">
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Published Date</label>
                      <input type="date" value={editedBook.dates.publishDate || ''} onChange={e => updateField(['dates', 'publishDate'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded text-xs px-2 py-1.5 outline-none focus:border-[var(--color-brand-accent)]" />
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-[var(--color-brand-text)] flex items-center gap-1"><DollarSign size={14} className="text-green-500"/> Economics</h4>
                <div className={`space-y-3 transition-all duration-300 ${editedBook.status === 'Wishlist' ? 'ring-2 ring-green-500/50 rounded p-2.5 -m-2.5 bg-green-500/5' : ''}`}>
                   <div>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 block">Cost / Value</label>
                      <div className="relative">
                         <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                         <input type="number" min="0" step="0.01" value={editedBook.economics.cost || ''} onChange={e => updateField(['economics', 'cost'], parseFloat(e.target.value)||0)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg pl-7 pr-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" placeholder="0.00" />
                      </div>
                   </div>
                   <div>
                      <label className="text-[10px] uppercase text-gray-500 font-bold mb-1 flex items-center gap-1">Buy URL <ExternalLink size={10} /></label>
                      <input type="url" value={editedBook.economics.buyUrl || ''} onChange={e => updateField(['economics', 'buyUrl'], e.target.value)} className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] text-sm" placeholder="https://..." />
                   </div>
                </div>
             </div>
          </div>

          <hr className="border-[var(--color-brand-muted)]" />

          {/* Notes */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-500 mb-2 block">Notes & Review</label>
            <textarea 
              value={editedBook.notes}
              onChange={(e) => updateField(['notes'], e.target.value)}
              rows={4}
              className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-4 py-3 outline-none focus:border-[var(--color-brand-accent)] resize-none shadow-inner text-sm"
              placeholder="Jot down your thoughts, quotes, or a full review..."
            />
          </div>

        </div>

        {/* Sticky Footer */}
        <div className="p-4 border-t border-[var(--color-brand-muted)] bg-[var(--color-brand-bg)] flex gap-3 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-10">
          <button 
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-bold bg-[var(--color-brand-surface)] hover:bg-[var(--color-brand-muted)] text-[var(--color-brand-text)] transition-colors border border-[var(--color-brand-muted)]"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="flex-[2] py-3 bg-[var(--color-brand-accent)] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 shadow-md transition-all active:scale-[0.98]"
          >
            <Save size={20} /> {isNew ? 'Add Book to Library' : 'Save Changes'}
          </button>
        </div>

      </div>
    </>
  );
}
