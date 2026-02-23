import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  UserRole, Table, TableStatus, KOT, OrderItem, MenuItem, ItemCategory, Bill, EditLog
} from './types.ts';
import { INITIAL_TABLES, GST_RATE as INITIAL_GST } from './constants.tsx';
import WaiterView from './views/WaiterView.tsx';
import BartenderView from './views/BartenderView.tsx';
import BillingView from './views/BillingView.tsx';
import AdminView from './views/AdminView.tsx';
import { supabase } from './supabase.ts';
import { 
  Users, Beer, ShieldCheck, Briefcase, Loader2, CheckCircle2, X, Flame, RefreshCw, Zap
} from 'lucide-react';

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface SyncQueueItem {
  id: string;
  table: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE' | 'UPSERT';
  data: any;
  filter?: { column: string; value: any };
}

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [restaurantName, setRestaurantName] = useState('Redcliff');
  const [gstRate, setGstRate] = useState(INITIAL_GST);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [tables, setTables] = useState<Table[]>([]);
  const [kots, setKots] = useState<KOT[]>([]);
  const [completedKots, setCompletedKots] = useState<KOT[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [editLogs, setEditLogs] = useState<EditLog[]>([]);

  const syncQueueRef = useRef<SyncQueueItem[]>(JSON.parse(localStorage.getItem('redcliff_sync_queue') || '[]'));

  const notify = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotification({ id, message, type });
    setTimeout(() => setNotification(prev => prev?.id === id ? null : prev), 3000);
  }, []);

  const fetchData = useCallback(async (showSyncIndicator = false) => {
    if (showSyncIndicator) setIsSyncing(true);
    
    try {
      const [
        { data: menuData },
        { data: tableData },
        { data: kotData },
        { data: compKotData },
        { data: billData },
        { data: logData }
      ] = await Promise.all([
        supabase.from('menu_items').select('*').order('name'),
        supabase.from('tables').select('*').order('id'),
        supabase.from('kots').select('*').eq('completed', false).order('timestamp', { ascending: true }),
        supabase.from('kots').select('*').eq('completed', true).order('timestamp', { ascending: false }).limit(50),
        supabase.from('bills').select('*').order('timestamp', { ascending: false }).limit(100),
        supabase.from('edit_logs').select('*').order('timestamp', { ascending: false }).limit(50)
      ]);

      if (menuData) setMenuItems(menuData);
      if (tableData && tableData.length > 0) setTables(tableData);
      else setTables(INITIAL_TABLES);
      
      if (kotData) setKots(kotData);
      if (compKotData) setCompletedKots(compKotData);
      if (billData) setBills(billData);
      if (logData) setEditLogs(logData);

    } catch (error: any) {
      console.error('Fetch Sync Error:', error?.message);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, []);

  const processSyncQueue = useCallback(async () => {
    if (!navigator.onLine || syncQueueRef.current.length === 0) return;
    setIsSyncing(true);
    const failedItems: SyncQueueItem[] = [];
    for (const item of [...syncQueueRef.current]) {
      try {
        let error;
        if (item.action === 'INSERT') ({ error } = await supabase.from(item.table).insert(item.data));
        else if (item.action === 'UPDATE') ({ error } = await supabase.from(item.table).update(item.data).eq(item.filter!.column, item.filter!.value));
        else if (item.action === 'UPSERT') ({ error } = await supabase.from(item.table).upsert(item.data));
        else if (item.action === 'DELETE') ({ error } = await supabase.from(item.table).delete().eq(item.filter!.column, item.filter!.value));
        if (error) throw error;
      } catch (e: any) { failedItems.push(item); }
    }
    syncQueueRef.current = failedItems;
    localStorage.setItem('redcliff_sync_queue', JSON.stringify(failedItems));
    if (failedItems.length === 0) { notify('Cloud database synchronized', 'success'); fetchData(); }
    setIsSyncing(false);
  }, [fetchData, notify]);

  const safeWrite = useCallback(async (table: string, action: 'INSERT' | 'UPDATE' | 'UPSERT' | 'DELETE', data: any, filter?: { column: string; value: any }) => {
    // Optimistic update for tables
    if (table === 'tables' && action === 'UPDATE') {
      setTables(prev => prev.map(t => t.id === filter?.value ? { ...t, ...data } : t));
    }

    if (navigator.onLine) {
      try {
        let error;
        if (action === 'INSERT') ({ error } = await supabase.from(table).insert(data));
        else if (action === 'UPDATE') ({ error } = await supabase.from(table).update(data).eq(filter!.column, filter!.value));
        else if (action === 'UPSERT') ({ error } = await supabase.from(table).upsert(data));
        else if (action === 'DELETE') ({ error } = await supabase.from(table).delete().eq(filter!.column, filter!.value));
        if (!error) return true;
      } catch (e: any) { console.error('Write Error:', e.message); }
    }
    syncQueueRef.current.push({ id: Math.random().toString(), table, action, data, filter });
    localStorage.setItem('redcliff_sync_queue', JSON.stringify(syncQueueRef.current));
    notify('Queued for cloud sync', 'info');
    return true;
  }, [notify]);

  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); processSyncQueue(); };
    const handleOffline = () => { setIsOnline(false); notify('System operating offline', 'error'); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    fetchData();
    
    const sub = supabase.channel('pos-realtime-matrix')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tables' }, () => fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'kots' }, () => fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bills' }, () => fetchData(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => fetchData(true))
      .subscribe();

    return () => { 
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      supabase.removeChannel(sub);
    };
  }, [fetchData, processSyncQueue, notify]);

  const handleAddOrder = async (tid: string, items: OrderItem[], role: UserRole) => {
    const table = tables.find(t => t.id === tid);
    if (!table) return;
    const now = Date.now();
    const updatedItems = [...table.currentOrderItems, ...items];
    await safeWrite('tables', 'UPDATE', { 
      status: TableStatus.OCCUPIED, currentOrderItems: updatedItems, occupiedSince: table.status === TableStatus.FREE ? now : table.occupiedSince 
    }, { column: 'id', value: tid });
    const fItems = items.filter(i => i.category === ItemCategory.FOOD);
    const bItems = items.filter(i => i.category !== ItemCategory.FOOD);
    if (fItems.length > 0) await safeWrite('kots', 'INSERT', [{ tableId: tid, items: fItems, timestamp: now, type: 'Kitchen', staffName: role, completed: false }]);
    if (bItems.length > 0) await safeWrite('kots', 'INSERT', [{ tableId: tid, items: bItems, timestamp: now, type: 'Bar', staffName: role, completed: false }]);
    fetchData();
  };

  const handleUpdateQuantity = async (tid: string, iid: string, q: number) => {
    const table = tables.find(t => t.id === tid);
    if (!table) return;
    const item = table.currentOrderItems.find(i => i.id === iid);
    if (!item) return;
    const updated = table.currentOrderItems.map(i => i.id === iid ? { ...i, quantity: Math.max(0, q) } : i).filter(i => i.quantity > 0);
    await safeWrite('tables', 'UPDATE', { currentOrderItems: updated, status: updated.length === 0 ? TableStatus.FREE : table.status, occupiedSince: updated.length === 0 ? null : table.occupiedSince }, { column: 'id', value: tid });
    fetchData();
  };

  const renderView = () => {
    if (!currentRole) return <RoleSelection onSelect={setCurrentRole} isOnline={isOnline} />;
    if (isLoading) return <div className="flex-1 flex flex-col items-center justify-center gap-10 bg-[#020617]"><div className="relative"><Loader2 className="w-16 h-16 text-amber-500 animate-spin opacity-20" /><Flame className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-500 w-8 h-8 animate-pulse" /></div><p className="text-white font-black uppercase tracking-[0.5em] text-[10px]">Syncing with Supabase...</p></div>;
    const common = { editLogs, onLogout: () => setCurrentRole(null), isDarkMode, onToggleTheme: () => setIsDarkMode(!isDarkMode), menuItems, notify, bills, completedKots, isOnline };
    switch (currentRole) {
      case UserRole.WAITER: return <WaiterView tables={tables} onAddOrder={handleAddOrder} onUpdateQuantity={handleUpdateQuantity} onPrintKOT={() => {}} onTransferTable={async (s, t) => {}} {...common} />;
      case UserRole.BARTENDER: return <BartenderView tables={tables} kots={kots.filter(k => k.type === 'Bar')} onAddOrder={handleAddOrder} onUpdateStatus={async (tid, iid, s) => {}} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={(tid, iid) => handleUpdateQuantity(tid, iid, 0)} onUpdateKOTItem={async (k, i, q) => {}} onMarkComplete={async id => { await safeWrite('kots', 'UPDATE', { completed: true }, { column: 'id', value: id }); fetchData(); }} onPrintKOT={() => {}} {...common} />;
      case UserRole.BILLING: return <BillingView tables={tables} onSettle={async b => { await safeWrite('bills', 'INSERT', [b]); await safeWrite('tables', 'UPDATE', { status: TableStatus.FREE, currentOrderItems: [], occupiedSince: null }, { column: 'id', value: b.tableId }); await safeWrite('kots', 'UPDATE', { completed: true }, { column: 'tableId', value: b.tableId }); fetchData(); }} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={(tid, iid) => handleUpdateQuantity(tid, iid, 0)} gstRate={gstRate} {...common} />;
      case UserRole.ADMIN: return <AdminView tables={tables} kots={kots} onUpdateMenu={async i => { await safeWrite('menu_items', 'UPSERT', [i]); fetchData(); }} onRemoveMenu={async id => { await safeWrite('menu_items', 'DELETE', null, { column: 'id', value: id }); fetchData(); }} restaurantName={restaurantName} setRestaurantName={setRestaurantName} gstRate={gstRate} setGstRate={setGstRate} {...common} />;
      default: return null;
    }
  };

  return (
    <div className={`min-h-screen w-full bg-[#020617] ${isDarkMode ? '' : 'theme-light'}`}>
      {renderView()}
      {notification && <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[2500] w-full max-w-xs px-4"><div className="glass-card !rounded-[2rem] p-5 shadow-3xl flex items-center gap-4 border-white/20 animate-enter bg-slate-900/90"><div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${notification.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'}`}><CheckCircle2 size={18} /></div><div className="flex-1 text-[11px] font-black text-white text-left">{notification.message}</div><button onClick={() => setNotification(null)} className="p-2 text-slate-700 hover:text-white"><X size={16} /></button></div></div>}
    </div>
  );
};

const RoleSelection: React.FC<{ onSelect: (role: UserRole) => void, isOnline: boolean }> = ({ onSelect, isOnline }) => {
  const roles = [
    { type: UserRole.WAITER, icon: Users, desc: 'Manage tables and take orders' },
    { type: UserRole.BARTENDER, icon: Beer, desc: 'Manage bar and drink orders' },
    { type: UserRole.BILLING, icon: Briefcase, desc: 'Handle payments and billing' },
    { type: UserRole.ADMIN, icon: ShieldCheck, desc: 'App settings and analytics' },
  ];
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden app-container py-12">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24 items-center relative z-10 px-6">
        <div className="text-center lg:text-left space-y-6 animate-enter">
          <h1 className="logo-font text-[22vw] lg:text-[10rem] font-bold tracking-tighter leading-none select-none">Redcliff</h1>
          <div className="flex flex-wrap justify-center lg:justify-start gap-4">
            <span className="px-6 py-3 rounded-full glass-card !bg-white/5 border-white/10 text-[10px] font-black text-amber-500 uppercase tracking-[0.5em] flex items-center gap-3 shadow-2xl"><ShieldCheck size={16} /> PREMIUM CLOUD POS</span>
            <span className={`px-6 py-3 rounded-full border text-[10px] font-black uppercase tracking-[0.5em] flex items-center gap-3 shadow-2xl ${isOnline ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>{isOnline ? 'Connected' : 'Offline'}</span>
          </div>
        </div>
        <div className="glass-card !rounded-[4rem] p-10 lg:p-14 space-y-10 animate-enter bg-slate-900/80 border-white/5 shadow-2xl">
          <div className="pb-8 border-b border-white/5 text-left"><h3 className="text-white font-black text-3xl uppercase tracking-tighter leading-none">Choose Access</h3><p className="text-slate-700 font-bold text-[10px] uppercase mt-4 tracking-[0.4em] leading-none">Select a role to initialize session</p></div>
          <div className="space-y-4">
            {roles.map((role) => (
              <button key={role.type} onClick={() => onSelect(role.type)} className="w-full flex items-center gap-6 p-5 rounded-[2.5rem] bg-slate-950/40 hover:bg-amber-500 group border border-white/5 transition-all shadow-xl active:scale-95 duration-500">
                <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-[1.8rem] bg-white/5 flex items-center justify-center text-slate-700 group-hover:text-white transition-all shrink-0"><role.icon size={28} /></div>
                <div className="text-left flex-1 min-w-0"><h4 className="font-black text-xl text-white uppercase tracking-tight group-hover:translate-x-2 transition-transform leading-none">{role.type}</h4><p className="text-slate-700 text-[11px] font-semibold mt-2.5 group-hover:text-white/80 transition-colors leading-tight">{role.desc}</p></div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;