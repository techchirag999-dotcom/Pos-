import React, { useState, useMemo } from 'react';
import { Table, TableStatus, Bill, OrderItem } from '../types';
import { TableGrid } from '../components/TableGrid';
import { GlassCard } from '../components/GlassCard';
import { 
  LogOut, Minus, Plus, Trash2, X, Sun, Moon, CreditCard, Receipt, 
  User as UserIcon, IndianRupee, ShieldCheck, Smartphone,
  Banknote, ArrowLeft
} from 'lucide-react';

interface BillingViewProps {
  tables: Table[];
  onSettle: (bill: Bill) => void;
  onUpdateQuantity: (tableId: string, itemId: string, quantity: number) => void;
  onRemoveItem: (tableId: string, itemId: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
  gstRate: number;
  isOnline: boolean;
  bills: Bill[];
}

const BillingView: React.FC<BillingViewProps> = ({ 
  tables, onSettle, onUpdateQuantity, onRemoveItem, onLogout, isDarkMode, onToggleTheme, notify, gstRate, isOnline, bills
}) => {
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState('UPI');

  const selectedTable = tables.find(t => t.id === selectedTableId);
  const activeItems = useMemo(() => selectedTable?.currentOrderItems || [], [selectedTable]);
  const subtotal = useMemo(() => activeItems.reduce((sum, item) => sum + (item.price * item.quantity), 0), [activeItems]);
  const gstValue = subtotal * gstRate;
  const grandTotal = Math.max(0, subtotal + gstValue - discount);

  const handleAuthorize = () => {
    if (!selectedTableId || activeItems.length === 0) return;
    const billRecord: Bill = {
      id: `RC-B-${Date.now()}`,
      tableId: selectedTableId,
      items: activeItems,
      subtotal,
      gst: gstValue,
      serviceCharge: 0,
      discount,
      tip: 0,
      total: grandTotal,
      paymentMode,
      timestamp: Date.now(),
      staffName: 'Billing Staff',
      customerName: 'Walk-in Guest',
      customerPhone: ''
    };
    onSettle(billRecord);
    notify(`Table ${selectedTableId} settled`, 'success');
    setSelectedTableId(null);
    setDiscount(0);
  };

  return (
    <div className="flex flex-col h-screen bg-transparent overflow-hidden text-white">
      <header className="glass-nav py-4 px-6 sm:px-12 flex items-center justify-between z-[200] shrink-0 border-b border-white/5">
        <div className="flex flex-col text-left cursor-pointer" onClick={() => setSelectedTableId(null)}>
          <h1 className="logo-font text-2xl sm:text-4xl tracking-tighter font-bold">Redcliff</h1>
          <span className="text-slate-800 text-[9px] font-black uppercase tracking-[0.3em] mt-1">Billing Station</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={onLogout} className="px-5 py-3 glass-card !rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-amber-500 transition-all flex items-center gap-2 shadow-lg">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-y-auto pt-6 px-6 no-scrollbar animate-enter">
          {!selectedTableId ? (
            <div className="max-w-[1400px] mx-auto">
              <TableGrid tables={tables} onTableSelect={t => t.status !== TableStatus.FREE && setSelectedTableId(t.id)} />
            </div>
          ) : (
            <div className="max-w-5xl mx-auto space-y-10 text-left pb-40">
              <div className="flex items-center gap-8 glass-card p-10 !rounded-[2.5rem] bg-amber-500/[0.03] border-white/5">
                <button onClick={() => setSelectedTableId(null)} className="p-6 glass-card !rounded-2xl hover:bg-amber-500 hover:text-white transition-all shadow-xl"><ArrowLeft size={32} /></button>
                <h2 className="text-6xl font-black text-white tracking-tighter uppercase leading-none">Table {selectedTableId}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeItems.map(item => (
                   <GlassCard key={item.id} className="p-6 bg-[#0b1120]/80 border-white/5 flex items-center justify-between group shadow-xl">
                      <div className="text-left">
                         <h5 className="text-xl font-black text-white uppercase tracking-tight leading-none mb-2">{item.name}</h5>
                         <span className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">{item.quantity} x ₹{item.price}</span>
                      </div>
                      <div className="flex items-center gap-5">
                         <span className="text-3xl font-black text-white tabular-nums tracking-tighter">₹{item.price * item.quantity}</span>
                         <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-white/10">
                            <button onClick={() => onUpdateQuantity(selectedTableId!, item.id, item.quantity - 1)} className="p-2 text-slate-800 hover:text-rose-500 transition-all"><Minus size={16} /></button>
                            <button onClick={() => onUpdateQuantity(selectedTableId!, item.id, item.quantity + 1)} className="p-2 text-slate-800 hover:text-emerald-500 transition-all"><Plus size={16} /></button>
                         </div>
                      </div>
                   </GlassCard>
                ))}
              </div>
            </div>
          )}
        </main>
        {selectedTableId && (
           <aside className="w-[400px] bg-slate-950 border-l border-white/10 shadow-2xl flex flex-col p-8 space-y-10 text-left">
             <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Checkout</h3>
             <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Discount (₹)</label>
                   <input type="number" className="w-full bg-black/40 border border-white/5 p-4 rounded-xl text-xl font-black text-rose-500 outline-none shadow-inner" value={discount || ''} onChange={e => setDiscount(Number(e.target.value))} placeholder="0" />
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Payment Mode</label>
                   <div className="grid grid-cols-3 gap-3">
                      {['UPI', 'CARD', 'CASH'].map(mode => (
                         <button key={mode} onClick={() => setPaymentMode(mode)} className={`py-4 rounded-xl border transition-all ${paymentMode === mode ? 'bg-amber-500 border-amber-500 text-white shadow-lg' : 'bg-black/40 border-white/5 text-slate-900'}`}>{mode}</button>
                      ))}
                   </div>
                </div>
             </div>
             <div className="mt-auto space-y-6 pt-10 border-t border-white/5">
                <div className="flex justify-between text-slate-800 font-black text-[11px] uppercase tracking-widest">
                   <span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end">
                   <span className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-1">Total</span>
                   <span className="text-5xl font-black text-white tracking-tighter">₹{grandTotal.toLocaleString()}</span>
                </div>
                <button onClick={handleAuthorize} className="w-full py-6 rounded-[2rem] premium-btn-flow text-white font-black uppercase tracking-[0.4em] text-[13px] shadow-3xl border-b-[8px] border-amber-950 flex items-center justify-center gap-4">
                   <ShieldCheck size={24} /> AUTHORIZE PAYMENT
                </button>
             </div>
           </aside>
        )}
      </div>
    </div>
  );
};

export default BillingView;