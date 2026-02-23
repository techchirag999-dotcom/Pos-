import React, { useState, useMemo } from 'react';
import { Table, MenuItem, OrderItem, UserRole, ItemCategory, TableStatus } from '../types';
import { TableGrid } from '../components/TableGrid';
import { GlassCard } from '../components/GlassCard';
import { 
  Search, Plus, ArrowLeft, LogOut, Sun, Moon, Utensils, Wine, Flame
} from 'lucide-react';

interface WaiterViewProps {
  tables: Table[]; menuItems: MenuItem[]; onAddOrder: (tableId: string, items: OrderItem[], role: UserRole) => void; onUpdateQuantity: (tableId: string, itemId: string, quantity: number) => void; onLogout: () => void; onPrintKOT: (kotId?: string) => void; onTransferTable: (sourceId: string, targetId: string) => void; isDarkMode: boolean; onToggleTheme: () => void; notify: (msg: string, type?: 'success' | 'info' | 'error') => void; isOnline: boolean;
}

const WaiterView: React.FC<WaiterViewProps> = ({ tables, menuItems, onAddOrder, onLogout, isDarkMode, onToggleTheme, notify, isOnline }) => {
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'ALL'>('ALL');

  const selectedTable = tables.find(t => t.id === selectedTableId);
  
  const filteredMenu = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, categoryFilter, searchQuery]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { id: `OI-${Date.now()}-${item.id}`, menuItemId: item.id, name: item.name, price: item.price, quantity: 1, status: 'Pending', category: item.category, isVeg: item.isVeg, notes: '' }];
    });
    notify(`${item.name} added to draft`, 'success');
  };

  const handleSendOrder = () => {
    if (selectedTableId && cart.length > 0) {
      onAddOrder(selectedTableId, cart, UserRole.WAITER);
      setCart([]);
      setSelectedTableId(null);
      notify('Order placed successfully', 'success');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-transparent overflow-hidden text-white">
      <header className="glass-nav py-4 px-10 flex items-center justify-between z-[60] shrink-0 border-b border-white/5">
        <h1 className="logo-font text-2xl sm:text-4xl tracking-tighter font-bold" onClick={() => setSelectedTableId(null)}>REDCLIFF</h1>
        <div className="flex items-center gap-4">
          <button onClick={onToggleTheme} className="p-3 glass-card !rounded-2xl text-slate-700 hover:text-white transition-all shadow-xl">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
          <button onClick={onLogout} className="px-5 py-3 glass-card !rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] text-slate-700 hover:text-amber-500 transition-all flex items-center gap-3 shadow-xl"><LogOut size={16} /> LOGOUT</button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto pt-10 pb-32 no-scrollbar animate-enter px-12 max-w-[1800px] mx-auto w-full">
        {!selectedTableId ? (
          <TableGrid tables={tables} onTableSelect={t => setSelectedTableId(t.id)} />
        ) : (
          <div className="w-full space-y-12 text-left">
            <div className="flex items-center gap-10 glass-card p-10 !rounded-[3rem] bg-amber-500/[0.04] border-white/5 shadow-3xl">
              <button onClick={() => setSelectedTableId(null)} className="p-6 glass-card !rounded-2xl hover:bg-amber-500 hover:text-white transition-all shadow-xl"><ArrowLeft size={32} /></button>
              <h2 className="text-7xl font-black text-white tracking-tighter uppercase">Table {selectedTableId}</h2>
            </div>
            <div className="flex flex-col lg:flex-row gap-5 sticky top-0 z-[50] py-4 bg-[#020617]/95 backdrop-blur-3xl border-b border-white/5">
                <input type="text" placeholder="Search menu..." className="flex-1 pl-16 pr-8 py-6 bg-slate-950 border border-white/10 rounded-[3rem] text-white shadow-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                <div className="flex p-1.5 bg-slate-950/60 border border-white/10 rounded-[3rem] gap-1.5 overflow-x-auto no-scrollbar">
                    {['ALL', ItemCategory.FOOD, ItemCategory.DRINK, ItemCategory.HOOKAH].map(cat => (
                        <button key={cat} onClick={() => setCategoryFilter(cat as any)} className={`px-12 py-5 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.3em] transition-all whitespace-nowrap ${categoryFilter === cat ? 'bg-amber-500 text-white shadow-xl' : 'text-slate-800 hover:text-slate-100'}`}>{cat}</button>
                    ))}
                </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-8 pb-48">
              {filteredMenu.map(item => (
                <GlassCard key={item.id} className="p-6 flex flex-col group bg-[#0b1120] !rounded-[2.5rem] border-white/5 transition-all hover:translate-y-[-12px] shadow-3xl text-left">
                  <img src={item.image} className="aspect-square rounded-[2rem] object-cover mb-8" />
                  <h4 className="text-[16px] font-black text-white uppercase truncate leading-tight group-hover:text-amber-500 transition-colors mb-4">{item.name}</h4>
                  <div className="flex justify-between items-center pt-6 border-t border-white/10">
                    <span className="text-2xl font-black text-white">₹{item.price}</span>
                    <button onClick={() => addToCart(item)} className="p-4 bg-slate-950 rounded-2xl text-slate-800 hover:bg-amber-500 hover:text-white transition-all"><Plus size={24} /></button>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}
      </main>
      {cart.length > 0 && selectedTableId && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 z-[200]">
           <button onClick={handleSendOrder} className="w-full py-7 rounded-[3rem] premium-btn-flow text-white font-black uppercase tracking-[0.4em] text-[14px] shadow-3xl border-b-[10px] border-amber-950 flex items-center justify-center gap-6">
              PLACE ORDER FOR TABLE {selectedTableId} ({cart.length} ITEMS)
           </button>
        </div>
      )}
    </div>
  );
};

export default WaiterView;