import React, { useState, useMemo } from 'react';
import { Table, MenuItem, OrderItem, UserRole, ItemCategory, KOT, EditLog } from '../types';
import { TableGrid } from '../components/TableGrid';
import { GlassCard } from '../components/GlassCard';
import { 
  Search, Plus, ArrowLeft, LogOut, Wine, Sun, Moon, Flame
} from 'lucide-react';

interface BartenderViewProps {
  tables: Table[];
  kots: KOT[];
  completedKots: KOT[];
  editLogs: EditLog[];
  menuItems: MenuItem[];
  onAddOrder: (tableId: string, items: OrderItem[], role: UserRole) => void;
  onUpdateStatus: (tableId: string, itemId: string, status: OrderItem['status']) => void;
  onUpdateQuantity: (tableId: string, iid: string, q: number) => void;
  onRemoveItem: (tid: string, iid: string) => void;
  onUpdateKOTItem: (kotId: string, itemId: string, newQuantity: number) => void;
  onMarkComplete: (kotId: string) => void;
  onPrintKOT: (kotId: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
  isOnline: boolean;
}

const BartenderView: React.FC<BartenderViewProps> = ({ 
  tables, menuItems, onAddOrder, onLogout, isDarkMode, onToggleTheme, notify, isOnline 
}) => {
  const [activeTab, setActiveTab] = useState<'Take Orders' | 'Bar Orders'>('Take Orders');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'ALL'>('ALL');

  const selectedTable = tables.find(t => t.id === selectedTableId);
  
  const filteredMenu = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchQuery, categoryFilter]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, {
        id: `BI-${Date.now()}-${item.id}`,
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        status: 'Pending',
        category: item.category,
        isVeg: item.isVeg,
        notes: ''
      }];
    });
    notify(`${item.name} added to queue`, 'success');
  };

  const handleSendOrder = () => {
    if (selectedTableId && cart.length > 0) {
      onAddOrder(selectedTableId, cart, UserRole.BARTENDER);
      setCart([]);
      setSelectedTableId(null);
      notify('Order sent to bar/hookah', 'success');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#020617] overflow-hidden">
      <header className="glass-nav py-4 px-6 sm:px-12 flex items-center justify-between z-[100] shrink-0 border-b border-white/10">
        <div className="flex flex-col text-left" onClick={() => { setActiveTab('Take Orders'); setSelectedTableId(null); }}>
          <h1 className="logo-font text-2xl sm:text-4xl tracking-tighter leading-none font-bold">Redcliff</h1>
          <span className="text-slate-700 font-black text-[10px] uppercase tracking-[0.4em] mt-1">Bar Terminal</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={onToggleTheme} className="p-3.5 glass-card !rounded-2xl text-slate-700 hover:text-white transition-all shadow-xl"><Sun size={22} /></button>
          <button onClick={onLogout} className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl shadow-xl"><LogOut size={22} /></button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto pt-6 sm:pt-12 pb-32 no-scrollbar animate-enter">
        {!selectedTableId ? (
          <div className="max-w-[1500px] mx-auto px-6 sm:px-12">
            <TableGrid tables={tables} onTableSelect={t => setSelectedTableId(t.id)} selectedTableId={selectedTableId || undefined} />
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-10 px-6 sm:px-12">
            <div className="flex items-center gap-10 text-left">
              <button onClick={() => setSelectedTableId(null)} className="p-6 glass-card !rounded-2xl hover:bg-amber-500 hover:text-white transition-all shadow-2xl active:scale-90"><ArrowLeft size={32} /></button>
              <h2 className="text-5xl sm:text-8xl font-black text-white tracking-tighter uppercase leading-none">Table {selectedTableId}</h2>
            </div>
            <div className="sticky top-0 z-40 bg-[#020617]/95 py-6 backdrop-blur-3xl border-b border-white/10">
               <div className="flex flex-col lg:flex-row gap-5">
                  <div className="relative flex-1 group">
                     <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700" size={24} />
                     <input type="text" placeholder="Search menu..." className="w-full pl-16 pr-8 py-6 bg-slate-950/90 border border-white/10 rounded-[3rem] text-white shadow-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  </div>
               </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-8 pb-48">
              {filteredMenu.map(item => (
                <GlassCard key={item.id} className="p-6 flex flex-col group bg-[#0b1120] border-white/5 !rounded-[3rem] shadow-3xl hover:translate-y-[-10px] text-left">
                  <div className="relative aspect-square rounded-[2.5rem] overflow-hidden mb-8 bg-slate-950 shadow-inner">
                    <img src={item.image} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-[18px] font-black text-white uppercase truncate leading-tight group-hover:text-amber-500 transition-colors">{item.name}</h4>
                  <div className="mt-auto pt-6 border-t border-white/10 flex justify-between items-center">
                    <span className="text-2xl font-black text-white">₹{item.price}</span>
                    <button onClick={() => addToCart(item)} className="p-4 bg-white/5 rounded-2xl text-slate-800 hover:bg-amber-500 hover:text-white transition-all"><Plus size={24} /></button>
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
              SEND ORDER TO TABLE {selectedTableId} ({cart.length} ITEMS)
           </button>
        </div>
      )}
    </div>
  );
};

export default BartenderView;