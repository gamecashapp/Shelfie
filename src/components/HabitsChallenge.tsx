import { useState, useMemo, useRef, useEffect } from 'react';
import { useStore } from '../StoreContext';
import { Flame, Target, Settings, CheckCircle2, ChevronDown, Plus, Minus, X, BookOpen, AlertCircle } from 'lucide-react';
import { format, subDays, startOfWeek, eachDayOfInterval, differenceInDays, parseISO, addDays, getMonth, isSameMonth } from 'date-fns';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function HabitsChallenge() {
  const { state, logHabit, setChallengeConfig, updateBook } = useStore();
  const { challenge, habitLogs, habitStreak, longestStreak } = state;
  
  const [logAmount, setLogAmount] = useState<number>(challenge.dailyTarget);
  const [showConfig, setShowConfig] = useState(false);
  
  const heatmapScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heatmapScrollRef.current) {
      heatmapScrollRef.current.scrollLeft = heatmapScrollRef.current.scrollWidth;
    }
  }, []);

  // Distribute Progress State
  const activeBooks = state.books.filter(b => b.status === 'Reading Now');
  const [selectedBookToUpdate, setSelectedBookToUpdate] = useState<string>(activeBooks.length === 1 ? activeBooks[0].id : '');
  const [showDistributePrompt, setShowDistributePrompt] = useState(false);
  const [lastLoggedAmount, setLastLoggedAmount] = useState(0);

  // --- 1. METRICS & DATA ---
  const todayStr = new Date().toISOString().split('T')[0];
  const isGoalMetToday = (habitLogs[todayStr]?.amount || 0) >= challenge.dailyTarget;

  // Total accumulation
  const totalAccumulated = Object.values(habitLogs).reduce((acc, val) => acc + val.amount, 0);
  const totalGoal = challenge.dailyTarget * challenge.durationDays;
  const progressPercent = Math.min((totalAccumulated / totalGoal) * 100, 100);

  // --- 2. HEATMAP GENERATION ---
  const heatmapDays = useMemo(() => {
    // 52 weeks ending this week
    const end = new Date();
    const start = startOfWeek(subDays(end, 52 * 7 - 1)); // ~364 days ago
    return eachDayOfInterval({ start, end });
  }, []);

  const getColorClass = (amount: number, target: number) => {
    if (amount === 0) return 'bg-[#E6DFD3] border-[#2A2E33]/10 dark:bg-[#1A1D20] dark:border-[#2A2E33]';
    const ratio = amount / target;
    if (ratio < 0.5) return 'bg-[#A3CBAE] border-[#A3CBAE] dark:bg-[#2D5A46] dark:border-[#2D5A46]';
    if (ratio < 1) return 'bg-[#6BB78A] border-[#6BB78A] dark:bg-[#3D7A5C] dark:border-[#3D7A5C]';
    return 'bg-[var(--color-brand-accent)] border-[var(--color-brand-accent)] shadow-[0_0_8px_var(--color-brand-accent)] z-10';
  };

  // --- 3. CHART DATA ---
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map(m => ({ name: m, actual: 0, goal: 0 }));
    
    // Distribute actual logs
    Object.entries(habitLogs).forEach(([dStr, entry]) => {
      const d = parseISO(dStr);
      // Only include this year for simplicity
      if (d.getFullYear() === new Date().getFullYear()) {
        data[d.getMonth()].actual += entry.amount;
      }
    });

    // Calculate goals per month (days in month * dailyTarget)
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 12; i++) {
      const daysInMonth = new Date(currentYear, i + 1, 0).getDate();
      data[i].goal = daysInMonth * challenge.dailyTarget;
    }

    return data;
  }, [habitLogs, challenge.dailyTarget]);

  // --- 4. ACTIONS ---
  const handleLog = (amount: number) => {
    logHabit(amount);
    setLastLoggedAmount(amount);
    if (activeBooks.length > 0) {
      setShowDistributePrompt(true);
    }
  };

  const handleDistribute = () => {
    if (!selectedBookToUpdate) return;
    const book = state.books.find(b => b.id === selectedBookToUpdate);
    if (!book) return;

    let newCurrent = book.progress.current + lastLoggedAmount;
    let newStatus = book.status;
    let targetFinish = book.dates.targetFinish;
    let finishDate = book.dates.finish;

    if (book.progress.total > 0 && newCurrent >= book.progress.total) {
      newCurrent = book.progress.total;
      newStatus = 'Completed';
      targetFinish = undefined;
      finishDate = todayStr;
    }

    updateBook(book.id, { 
      status: newStatus,
      progress: { ...book.progress, current: newCurrent },
      dates: { ...book.dates, finish: finishDate, targetFinish }
    });
    
    setShowDistributePrompt(false);
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-500 pb-12">
      
      {/* --- HERO STREAK & SUMMARY --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Streak Card */}
        <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl border border-[var(--color-brand-accent)] shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 opacity-10">
            <Flame size={120} className="text-[var(--color-brand-accent)]" />
          </div>
          
          <div className="flex items-center gap-2 mb-2 z-10">
            <Flame className={`${habitStreak > 0 ? 'text-orange-500 animate-pulse' : 'text-gray-400'}`} size={28} />
            <span className="text-sm font-bold uppercase tracking-widest text-gray-500">Active Streak</span>
          </div>
          <div className="text-7xl font-black text-[var(--color-brand-accent)] mb-2 z-10 drop-shadow-sm">
            {habitStreak}
          </div>
          <div className="text-xs font-bold bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] px-3 py-1 rounded-full z-10">
            Longest Record: {longestStreak} Days
          </div>
          
          {habitStreak === 0 && Object.keys(habitLogs).length > 0 && (
            <div className="absolute bottom-4 flex items-center gap-1 text-[10px] text-red-500 font-bold bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded">
              <AlertCircle size={12} /> Streak broken! Start again today.
            </div>
          )}
        </div>

        {/* Challenge Summary */}
        <div className="lg:col-span-2 bg-[var(--color-brand-surface)] p-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm flex flex-col relative">
          <button 
            onClick={() => setShowConfig(true)}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-[var(--color-brand-text)] hover:bg-[var(--color-brand-bg)] rounded-lg transition-colors"
          >
            <Settings size={20} />
          </button>
          
          <h3 className="text-xl font-bold font-serif mb-1 flex items-center gap-2">
            <Target className="text-[var(--color-brand-accent)]" /> 
            {challenge.dailyTarget} {challenge.unit} / Day
          </h3>
          <p className="text-sm text-gray-500 font-medium mb-6">for {challenge.durationDays} Days</p>

          <div className="mt-auto space-y-3">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-3xl font-black text-[var(--color-brand-text)]">{totalAccumulated.toLocaleString()}</span>
                <span className="text-gray-400 font-bold"> / {totalGoal.toLocaleString()} {challenge.unit}</span>
              </div>
              <div className="text-sm font-bold text-[var(--color-brand-accent)]">
                {Math.round(progressPercent)}% Complete
              </div>
            </div>

            <div className="w-full bg-[var(--color-brand-bg)] rounded-full h-3 border border-[var(--color-brand-muted)] overflow-hidden">
              <div 
                className="bg-[var(--color-brand-accent)] h-full transition-all duration-1000 ease-out" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* --- QUICK-LOG WIDGET --- */}
      <div className="bg-[var(--color-brand-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm text-center flex flex-col items-center gap-6">
        <h3 className="text-lg font-bold">Log Today's Progress</h3>
        
        {/* Stepper */}
        <div className="flex items-center gap-4 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-2xl p-2 shadow-inner">
          <button onClick={() => setLogAmount(Math.max(1, logAmount - 5))} className="w-12 h-12 flex items-center justify-center bg-[var(--color-brand-surface)] rounded-xl hover:bg-[var(--color-brand-muted)] active:scale-95 transition-all">
            <Minus size={20} />
          </button>
          <div className="w-24 text-center">
            <input 
              type="number" 
              value={logAmount}
              onChange={(e) => setLogAmount(parseInt(e.target.value) || 0)}
              className="w-full bg-transparent text-3xl font-black text-center outline-none"
            />
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">{challenge.unit}</span>
          </div>
          <button onClick={() => setLogAmount(logAmount + 5)} className="w-12 h-12 flex items-center justify-center bg-[var(--color-brand-surface)] rounded-xl hover:bg-[var(--color-brand-muted)] active:scale-95 transition-all">
            <Plus size={20} />
          </button>
        </div>

        {/* Action Chips */}
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => setLogAmount(10)} className="px-3 py-1 rounded-full text-xs font-bold border border-[var(--color-brand-muted)] hover:bg-[var(--color-brand-bg)]">+10 {challenge.unit}</button>
          <button onClick={() => setLogAmount(25)} className="px-3 py-1 rounded-full text-xs font-bold border border-[var(--color-brand-muted)] hover:bg-[var(--color-brand-bg)]">+25 {challenge.unit}</button>
          <button onClick={() => setLogAmount(challenge.dailyTarget)} className="px-3 py-1 rounded-full text-xs font-bold border border-[var(--color-brand-accent)] text-[var(--color-brand-accent)] hover:bg-[var(--color-brand-accent)]/10">Goal Met!</button>
        </div>

        <button 
          onClick={() => handleLog(logAmount)}
          className="w-full max-w-sm py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 bg-[var(--color-brand-accent)] text-white hover:bg-opacity-90 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          <CheckCircle2 size={24} /> Log Progress
        </button>

        {isGoalMetToday && (
           <p className="text-xs text-green-600 dark:text-green-400 font-bold animate-in slide-in-from-bottom-2">
             🎉 Awesome! You've met your daily target today.
           </p>
        )}
      </div>

      {/* --- GITHUB-STYLE HEATMAP --- */}
      <div className="bg-[var(--color-brand-surface)] py-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm w-full">
        <h3 className="text-sm font-bold uppercase text-gray-500 tracking-widest mb-4 px-6">Reading Heatmap</h3>
        <div 
          className="overflow-x-auto px-6 pb-4 hide-scrollbar w-full"
          ref={heatmapScrollRef}
        >
          <div className="min-w-[800px] flex gap-1 items-end">
          {/* Day Labels */}
          <div className="flex flex-col gap-1 mr-2 text-[10px] text-gray-400 font-medium pb-4">
            <div className="h-3"></div>
            <div className="h-3 leading-3">Mon</div>
            <div className="h-3"></div>
            <div className="h-3 leading-3">Wed</div>
            <div className="h-3"></div>
            <div className="h-3 leading-3">Fri</div>
            <div className="h-3"></div>
          </div>
          
          {/* Grid */}
          <div className="flex flex-col gap-1 flex-1 relative group">
            {/* Months Label row */}
            <div className="flex text-[10px] text-gray-400 font-medium h-4 relative">
              {(() => {
                const months: React.ReactNode[] = [];
                let lastMonth = -1;
                for (let i = 0; i < heatmapDays.length; i += 7) {
                  const d = heatmapDays[i];
                  const m = getMonth(d);
                  if (m !== lastMonth) {
                    months.push(
                      <div key={i} className="absolute whitespace-nowrap" style={{ left: `${(i / 7) * 16}px` }}>
                        {format(d, 'MMM')}
                      </div>
                    );
                    lastMonth = m;
                  }
                }
                return months;
              })()}
            </div>
            
            {/* 7 rows for days */}
            {[1, 2, 3, 4, 5, 6, 0].map(dayIndex => (
              <div key={dayIndex} className="flex gap-1">
                {heatmapDays.filter(d => d.getDay() === dayIndex).map((date, i) => {
                  const dStr = format(date, 'yyyy-MM-dd');
                  const amount = habitLogs[dStr]?.amount || 0;
                  return (
                    <div 
                      key={i} 
                      className={`w-3 h-3 rounded-[2px] border transition-colors cursor-crosshair group/cell relative ${getColorClass(amount, challenge.dailyTarget)}`}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/cell:flex items-center justify-center bg-black text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-50">
                        {format(date, 'MMM d, yyyy')}: {amount} {challenge.unit} {amount >= challenge.dailyTarget ? '⭐' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>

      {/* --- MONTHLY VOLUME CHART --- */}
      <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl border border-[var(--color-brand-muted)] shadow-sm">
        <h3 className="text-sm font-bold uppercase text-gray-500 tracking-widest mb-6">Monthly Volume Trends</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-brand-muted)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
              <Tooltip 
                cursor={{ fill: 'var(--color-brand-muted)', opacity: 0.4 }}
                contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-brand-muted)', backgroundColor: 'var(--color-brand-surface)' }}
              />
              <Bar dataKey="goal" fill="var(--color-brand-muted)" radius={[4, 4, 0, 0]} name={`Goal (${challenge.unit})`} />
              <Bar dataKey="actual" fill="var(--color-brand-accent)" radius={[4, 4, 0, 0]} name={`Actual (${challenge.unit})`} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* --- CONFIG MODAL --- */}
      {showConfig && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowConfig(false)}>
          <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl shadow-xl w-full max-w-md border border-[var(--color-brand-muted)]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Challenge Settings</h3>
              <button onClick={() => setShowConfig(false)} className="p-1 hover:bg-[var(--color-brand-muted)] rounded-full"><X size={20}/></button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Daily Target</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input 
                    type="number" 
                    value={challenge.dailyTarget} 
                    onChange={e => setChallengeConfig({ dailyTarget: parseInt(e.target.value) || 1 })}
                    className="w-full sm:flex-1 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)]"
                  />
                  <select 
                    value={challenge.unit} 
                    onChange={e => setChallengeConfig({ unit: e.target.value as 'pages'|'minutes' })}
                    className="w-full sm:w-32 bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-2 outline-none focus:border-[var(--color-brand-accent)]"
                  >
                    <option value="pages">Pages</option>
                    <option value="minutes">Minutes</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold uppercase text-gray-500 mb-1 block">Duration</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[30, 90, 180, 365].map(days => (
                    <button 
                      key={days}
                      onClick={() => setChallengeConfig({ durationDays: days })}
                      className={`py-2 text-sm font-bold rounded-lg border transition-colors ${challenge.durationDays === days ? 'bg-[var(--color-brand-accent)] text-white border-[var(--color-brand-accent)]' : 'border-[var(--color-brand-muted)] text-gray-500 hover:bg-[var(--color-brand-bg)]'}`}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-brand-muted)] mt-4">
                <button onClick={() => setShowConfig(false)} className="w-full py-3 bg-[var(--color-brand-accent)] text-white rounded-xl font-bold">Save Settings</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DISTRIBUTE PROMPT --- */}
      {showDistributePrompt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in" onClick={() => setShowDistributePrompt(false)}>
          <div className="bg-[var(--color-brand-surface)] p-6 rounded-2xl shadow-xl w-full max-w-sm border border-[var(--color-brand-muted)] animate-in slide-in-from-bottom-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold flex items-center gap-2 text-green-600 dark:text-green-400"><CheckCircle2/> Progress Logged!</h3>
               <button onClick={() => setShowDistributePrompt(false)} className="p-1 hover:bg-[var(--color-brand-muted)] rounded-full"><X size={20}/></button>
            </div>
            <p className="text-sm text-[var(--color-brand-text)] mb-6">
              You logged <span className="font-bold">{lastLoggedAmount} {challenge.unit}</span>. Would you like to add this directly to a book you are currently reading?
            </p>
            
            <div className="space-y-4">
              <select 
                value={selectedBookToUpdate}
                onChange={e => setSelectedBookToUpdate(e.target.value)}
                className="w-full bg-[var(--color-brand-bg)] border border-[var(--color-brand-muted)] rounded-lg px-3 py-3 outline-none focus:border-[var(--color-brand-accent)] font-medium"
              >
                {activeBooks.map(b => (
                  <option key={b.id} value={b.id}>{b.title} ({b.progress.current} / {b.progress.total})</option>
                ))}
              </select>
              
              <div className="flex gap-2">
                <button onClick={() => setShowDistributePrompt(false)} className="flex-1 py-3 text-sm font-bold text-gray-500 hover:bg-[var(--color-brand-bg)] rounded-xl border border-[var(--color-brand-muted)]">Skip</button>
                <button onClick={handleDistribute} className="flex-1 py-3 text-sm font-bold bg-[var(--color-brand-accent)] text-white rounded-xl shadow hover:opacity-90">Add to Book</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
