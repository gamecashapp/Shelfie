import { useState, useMemo } from 'react';
import { useStore } from '../StoreContext';
import { Grid, List, Library as LibraryIcon, Filter, Search } from 'lucide-react';
import ListView from './Library/ListView';
import GridView from './Library/GridView';
import ShelvesView from './Library/ShelvesView';

export default function Library({ onBookClick }: { onBookClick: (id: string) => void }) {
  const { state } = useStore();
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'shelves'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [filters, setFilters] = useState({
     Status: 'All',
     Format: 'All',
     Genre: 'All',
     Spice: 'All'
  });

  const filteredBooks = useMemo(() => {
     return state.books.filter(b => {
        // Dropdown Filters
        if (filters.Status !== 'All' && b.status !== filters.Status) return false;
        if (filters.Format !== 'All' && b.meta.format !== filters.Format) return false;
        if (filters.Genre !== 'All' && b.meta.genre !== filters.Genre) return false;
        if (filters.Spice !== 'All' && b.ratings.spice.toString() !== filters.Spice) return false;
        
        // Text Search
        if (searchQuery.trim() !== '') {
           const query = searchQuery.toLowerCase();
           if (!b.title.toLowerCase().includes(query) && !b.author.toLowerCase().includes(query)) {
              return false;
           }
        }
        
        return true;
     });
  }, [state.books, filters, searchQuery]);

  // Extract unique values for filter dropdowns
  const availableGenres = Array.from(new Set(state.books.map(b => b.meta.genre).filter(Boolean)));
  const availableFormats = Array.from(new Set(state.books.map(b => b.meta.format).filter(Boolean)));
  const availableSpice = Array.from(new Set(state.books.map(b => b.ratings.spice).filter(s => s > 0)));
  
  return (
     <div className="space-y-6 animate-in fade-in duration-500">
        
        {/* Header & Controls */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-[var(--color-brand-surface)] p-4 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm">
           
           {/* Filters & Search */}
           <div className="flex-1 flex flex-wrap gap-3 w-full items-center">
              
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                 <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                 <input 
                    type="text" 
                    placeholder="Search titles or authors..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-[var(--color-brand-accent)] transition-colors placeholder:text-gray-400"
                 />
              </div>

              <div className="w-px h-6 bg-[var(--color-brand-muted)] hidden sm:block mx-1"></div>
              
              <Filter size={16} className="text-[var(--color-brand-accent)] shrink-0 hidden sm:block mr-1" />
              
              <select 
                 value={filters.Status}
                 onChange={(e) => setFilters(prev => ({ ...prev, Status: e.target.value }))}
                 className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] text-[var(--color-brand-text)] text-sm rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] cursor-pointer min-w-[120px]"
              >
                 <option value="All">All Statuses</option>
                 {['Reading Now', 'To Be Read', 'Completed', "Didn't Finish"].map(status => (
                    <option key={status} value={status}>{status}</option>
                 ))}
              </select>

              {availableFormats.length > 0 && (
                 <select 
                    value={filters.Format}
                    onChange={(e) => setFilters(prev => ({ ...prev, Format: e.target.value }))}
                    className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] text-[var(--color-brand-text)] text-sm rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] cursor-pointer min-w-[120px]"
                 >
                    <option value="All">All Formats</option>
                    {availableFormats.map(format => (
                       <option key={format} value={format}>{format}</option>
                    ))}
                 </select>
              )}

              {availableGenres.length > 0 && (
                 <select 
                    value={filters.Genre}
                    onChange={(e) => setFilters(prev => ({ ...prev, Genre: e.target.value }))}
                    className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] text-[var(--color-brand-text)] text-sm rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] cursor-pointer min-w-[120px]"
                 >
                    <option value="All">All Genres</option>
                    {availableGenres.map(genre => (
                       <option key={genre} value={genre}>{genre}</option>
                    ))}
                 </select>
              )}

              {availableSpice.length > 0 && (
                 <select 
                    value={filters.Spice}
                    onChange={(e) => setFilters(prev => ({ ...prev, Spice: e.target.value }))}
                    className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] text-[var(--color-brand-text)] text-sm rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)] cursor-pointer min-w-[120px]"
                 >
                    <option value="All">All Spice Levels</option>
                    {availableSpice.sort().map(spice => (
                       <option key={spice} value={spice.toString()}>🌶️ {spice}</option>
                    ))}
                 </select>
              )}
           </div>

           {/* View Toggles */}
           <div className="flex bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg p-1 shrink-0">
              <button 
                 onClick={() => setViewMode('list')} 
                 className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}
                 title="List View"
              >
                 <List size={18} />
              </button>
              <button 
                 onClick={() => setViewMode('grid')} 
                 className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}
                 title="Grid View"
              >
                 <Grid size={18} />
              </button>
              <button 
                 onClick={() => setViewMode('shelves')} 
                 className={`p-1.5 rounded-md transition-all ${viewMode === 'shelves' ? 'bg-[var(--color-brand-surface)] shadow-sm text-[var(--color-brand-accent)]' : 'text-gray-400 hover:text-[var(--color-brand-text)]'}`}
                 title="Digital Shelves"
              >
                 <LibraryIcon size={18} />
              </button>
           </div>
        </div>

        {/* Views Container */}
        <div className="pt-2">
           {viewMode === 'list' && <ListView books={filteredBooks} onBookClick={onBookClick} />}
           {viewMode === 'grid' && <GridView books={filteredBooks} onBookClick={onBookClick} />}
           {viewMode === 'shelves' && <ShelvesView books={filteredBooks} onBookClick={onBookClick} />}
        </div>

     </div>
  );
}
