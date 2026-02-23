import React, { useState, useMemo, useRef } from 'react';
import { Table, KOT, Bill, MenuItem, ItemCategory, EditLog } from '../types.ts';
import { GlassCard } from '../components/GlassCard.tsx';
import { MENU_ITEMS, INITIAL_TABLES } from '../constants.tsx';
import { supabase } from '../supabase.ts';
import { 
  Monitor, Search, Plus, Trash2, X, Download, ShieldCheck, Sun, Moon, LogOut, Edit3,
  BarChart3, Layers, Database, Activity, Map, IndianRupee, RefreshCw, Wine, Image as ImageIcon,
  ChevronRight, UploadCloud, FilePieChart, Settings as SettingsIcon, Receipt,
  Utensils, Flame
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

interface AdminViewProps {
  tables: Table[]; 
  kots: KOT[]; 
  bills: Bill[]; 
  menuItems: MenuItem[]; 
  editLogs: EditLog[]; 
  onLogout: () => void; 
  isDarkMode: boolean; 
  onToggleTheme: () => void; 
  onUpdateMenu: (item: MenuItem) => void; 
  onRemoveMenu: (id: string) => void;
  restaurantName: string; 
  setRestaurantName: (name: string) => void; 
  gstRate: number; 
  setGstRate: (rate: number) => void; 
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
  isOnline: boolean;
}

const parseVal = (val: any): number => {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  const parsed = parseFloat(val);
  return isNaN(parsed) ? 0 : parsed;
};

const AdminView: React.FC<AdminViewProps> = ({ 
  tables, kots, bills, menuItems, onLogout, isDarkMode, onToggleTheme, onUpdateMenu, onRemoveMenu, notify, restaurantName, setRestaurantName, gstRate, setGstRate, isOnline 
}) => {
  const [activeSubTab, setActiveSubTab] = useState('Overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  const totalRevenue = useMemo(() => bills.reduce((sum, b) => sum + parseVal(b.total), 0), [bills]);
  const activeOrdersCount = useMemo(() => kots.length, [kots]);
  const settledOrderCount = useMemo(() => bills.length, [bills]);
  const occupancyPercentage = useMemo(() => {
    if (tables.length === 0) return 0;
    const occupiedCount = tables.filter(t => t.status !== 'Free').length;
    return Math.round((occupiedCount / tables.length) * 100);
  }, [tables]);

  const revenueChartData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime());
      d.setHours(d.getHours() - i);
      const hourStr = d.getHours().toString().padStart(2, '0') + ':00';
      const hourlyTotal = bills
        .filter(b => {
          const bDate = new Date(b.timestamp);
          return bDate.getHours() === d.getHours() && bDate.getDate() === d.getDate();
        })
        .reduce((sum, b) => sum + parseVal(b.total), 0);
      data.push({ time: hourStr, amount: Math.round(hourlyTotal) });
    }
    return data;
  }, [bills]);

  const handleSeedDatabase = async () => {
    if (!confirm('This will populate your Supabase project with default menu items and tables. Existing data will be merged. Proceed?')) return;
    setIsInitializing(true);
    try {
      const { error: mErr } = await supabase.from('menu_items').upsert(MENU_ITEMS);
      if (mErr) throw mErr;
      const { data: existingTables } = await supabase.from('tables').select('id').limit(1);
      if (!existingTables || existingTables.length === 0) {
        const { error: tErr } = await supabase.from('tables').insert(INITIAL_TABLES);
        if (tErr) throw tErr;
      }
      notify('Cloud Database Initialized Successfully', 'success');
    } catch (e: any) {
      notify(`Sync Error: ${e.message}`, 'error');
    } finally {
      setIsInitializing(false);
    }
  };

  const renderContent = () => {
    switch (activeSubTab) {
      case 'Overview':
        return (
          <div className="space-y-12 animate-enter text-left">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: "Gross Revenue", val: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { label: "Active KOTs", val: activeOrdersCount, icon: Activity, color: "text-amber-500", bg: "bg-amber-500/10" },
                { label: "Total Settled", val: settledOrderCount, icon: Receipt, color: "text-indigo-500", bg: "bg-indigo-500/10" },
                { label: "Floor Load", val: `${occupancyPercentage}%`, icon: Map, color: "text-rose-500", bg: "bg-rose-500/10" }
              ].map((stat, i) => (
                <GlassCard key={i} className="p-8 sm:p-12 bg-[#0b1120] border-white/5 relative overflow-hidden group !rounded-[3rem] shadow-3xl">
                  <div className={`absolute -right-4 -top-4 w-32 h-32 ${stat.bg} rounded-full blur-3xl opacity-40 group-hover:scale-125 transition-transform`}></div>
                  <div className="flex justify-between items-center mb-10 relative z-10">
                    <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] leading-none">{stat.label}</h4>
                    <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}><stat.icon size={20} /></div>
                  </div>
                  <div className="text-4xl sm:text-6xl font-black tracking-tighter text-white tabular-nums leading-none relative z-10">{stat.val}</div>
                </GlassCard>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
              <GlassCard className="xl:col-span-2 p-10 sm:p-14 bg-[#0b1120] border-white/5 !rounded-[4rem] shadow-3xl overflow-hidden min-h-[500px]">
                 <div className="flex items-center justify-between mb-16">
                    <h4 className="text-[12px] font-black text-white uppercase tracking-[0.5em] flex items-center gap-5"><BarChart3 size={20} className="text-amber-500" /> Revenue Stream</h4>
                    <div className="flex items-center gap-4 px-6 py-2.5 bg-white/5 border border-white/10 rounded-full">
                       <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                       <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Supabase Real-time Feed</span>
                    </div>
                 </div>
                 <div className="h-[400px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                           <linearGradient id="colRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6}/>
                              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                           </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#475569', fontWeight: 900}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#475569', fontWeight: 900}} dx={-10} />
                        <Tooltip contentStyle={{ backgroundColor: '#020617', border: '2px solid rgba(245,158,11,0.2)', borderRadius: '30px' }} />
                        <Area type="monotone" dataKey="amount" stroke="#f59e0b" strokeWidth={6} fillOpacity={1} fill="url(#colRev)" />
                      </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </GlassCard>
              
              <GlassCard className="p-10 sm:p-14 bg-[#0b1120] border-white/5 !rounded-[4rem] shadow-3xl flex flex-col justify-center items-center text-center space-y-10">
                <Database size={80} className="text-amber-500 opacity-20" />
                <div className="space-y-4">
                  <h4 className="text-xl font-black text-white uppercase tracking-tighter">Cloud Utility</h4>
                  <p className="text-[11px] text-slate-700 font-bold uppercase tracking-[0.2em] max-w-xs mx-auto">Sync local configuration with the primary Supabase cluster.</p>
                </div>
                <button 
                  disabled={isInitializing}
                  onClick={handleSeedDatabase}
                  className="w-full py-6 rounded-3xl premium-btn-flow text-white font-black uppercase tracking-[0.4em] text-[10px] shadow-2xl flex items-center justify-center gap-4 active:scale-95"
                >
                  {isInitializing ? <RefreshCw className="animate-spin" size={20} /> : <RefreshCw size={20} />} SETUP CLOUD TABLES
                </button>
              </GlassCard>
            </div>
          </div>
        );
      case 'Menu':
        return (
          <div className="space-y-10 animate-enter text-left">
            <div className="flex flex-col xl:flex-row gap-6 items-center">
              <div className="relative flex-1 w-full group">
                <Search size={24} className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-800" />
                <input type="text" placeholder={`Search among ${menuItems.length} registry items...`} className="w-full bg-slate-950 border border-white/10 pl-20 pr-10 py-7 rounded-[3rem] text-[16px] font-black focus:outline-none text-white focus:border-amber-500/50 transition-all shadow-3xl" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <div className="flex gap-4 w-full xl:w-auto">
                <button onClick={() => { setEditingItem({ name: '', price: 0, category: ItemCategory.FOOD, isVeg: true, image: '', description: '' }); setShowModal(true); }} className="flex-1 xl:w-auto flex items-center justify-center gap-5 bg-amber-500 text-white px-12 py-7 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.3em] shadow-3xl active:scale-95 transition-all">
                   <Plus size={24} /> NEW ENTRY
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-10 pb-32">
                {menuItems.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                    <GlassCard key={item.id} className="p-7 flex flex-col group bg-[#0b1120] border-white/5 hover:border-amber-500/50 shadow-3xl transition-all !rounded-[3.5rem] text-left">
                    <div className="relative aspect-square rounded-[3rem] overflow-hidden mb-8 bg-slate-950 border border-white/10">
                        <img src={item.image} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-1000" />
                        <div className="absolute top-5 right-5 px-5 py-2.5 bg-black/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-3xl">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none">{item.category}</span>
                        </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between px-2">
                        <h4 className="font-black text-xl text-white uppercase truncate tracking-tight group-hover:text-amber-500 transition-colors leading-none">{item.name}</h4>
                        <div className="flex justify-between items-center mt-10 pt-8 border-t border-white/5">
                            <span className="font-black text-3xl text-white tabular-nums tracking-tighter leading-none">₹{item.price}</span>
                            <div className="flex items-center gap-4">
                                <button onClick={() => { setEditingItem(item); setShowModal(true); }} className="p-4 bg-white/5 rounded-2xl text-slate-800 hover:text-amber-500 transition-all"><Edit3 size={20} /></button>
                                <button onClick={() => onRemoveMenu(item.id)} className="p-4 bg-white/5 rounded-2xl text-slate-800 hover:text-rose-500 transition-all"><Trash2 size={20} /></button>
                            </div>
                        </div>
                    </div>
                    </GlassCard>
                ))}
            </div>
          </div>
        );
      case 'History':
        return (
          <div className="space-y-12 animate-enter pb-32 text-left">
             <div className="flex flex-col lg:flex-row justify-between items-center gap-10 border-b border-white/5 pb-10">
                <div className="space-y-3">
                  <h4 className="text-[12px] font-black text-white uppercase tracking-[0.6em] leading-none">Global Sales Audit</h4>
                  <p className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">Cloud-native fiscal transparency</p>
                </div>
                <button className="w-full lg:w-auto flex items-center justify-center gap-6 px-14 py-6 bg-amber-500 text-white rounded-[2.5rem] text-[12px] font-black uppercase tracking-[0.5em] shadow-3xl border-b-[10px] border-amber-900 transition-all active:scale-95"><Download size={24} /> EXPORT FISCAL REPORT</button>
             </div>
             
             <GlassCard className="glass-card !rounded-[4rem] border-white/10 bg-[#0b1120] shadow-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-950 text-slate-700 font-black uppercase text-[11px] tracking-widest border-b border-white/5">
                    <tr>
                      <th className="px-12 py-10">Bill ID</th>
                      <th className="px-12 py-10">Table</th>
                      <th className="px-12 py-10">Payment Mode</th>
                      <th className="px-12 py-10 text-right">Gross Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[16px] font-bold text-slate-700">
                    {bills.map((bill) => (
                      <tr key={bill.id} className="hover:bg-white/[0.03] transition-colors group">
                        <td className="px-12 py-10 font-mono text-[12px] text-slate-900">#{bill.id.slice(-8)}</td>
                        <td className="px-12 py-10 text-white font-black uppercase tracking-tighter">Sector {bill.tableId}</td>
                        <td className="px-12 py-10 uppercase text-[10px] tracking-widest">{bill.paymentMode}</td>
                        <td className="px-12 py-10 text-right font-black text-3xl text-white tabular-nums tracking-tighter">₹{parseVal(bill.total).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </GlassCard>
          </div>
        );
      case 'Settings':
        return (
          <div className="max-w-4xl mx-auto space-y-12 animate-enter pb-32 text-left">
            <GlassCard className="p-14 lg:p-20 bg-[#0b1120] border-white/10 !rounded-[5rem] shadow-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-14 opacity-[0.03] pointer-events-none rotate-12"><SettingsIcon size={250} /></div>
              <h3 className="text-5xl lg:text-8xl font-black text-white uppercase tracking-tighter mb-16 leading-none">Core System</h3>
              <div className="space-y-12 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-5">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest leading-none">Identity Branding</label>
                    <input type="text" className="w-full bg-slate-950 border border-white/10 px-8 py-6 rounded-[2rem] text-white font-black uppercase tracking-[0.2em] outline-none shadow-inner" value={restaurantName} onChange={e => setRestaurantName(e.target.value)} />
                  </div>
                  <div className="space-y-5">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest leading-none">Fiscal GST Ratio</label>
                    <input type="number" className="w-full bg-slate-950 border border-white/10 px-8 py-6 rounded-[2rem] text-white font-black tabular-nums outline-none shadow-inner" value={gstRate * 100} onChange={e => setGstRate(Number(e.target.value) / 100)} />
                  </div>
                </div>
                <button onClick={() => notify('System Parameters Authorized', 'success')} className="w-full py-8 rounded-[3.5rem] bg-amber-500 text-white font-black uppercase tracking-[0.5em] text-[14px] shadow-3xl premium-btn border-b-[10px] border-amber-950 leading-none flex items-center justify-center gap-6 mt-12 active:scale-95 transition-all">
                  <ShieldCheck size={28} /> AUTHORIZE CHANGES
                </button>
              </div>
            </GlassCard>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#020617] overflow-hidden text-white">
      <header className="flex items-center justify-between px-6 sm:px-10 py-5 glass-nav z-[100] shrink-0 border-b border-white/5">
        <div className="flex flex-col text-left cursor-pointer" onClick={() => setActiveSubTab('Overview')}>
          <span className="logo-font text-2xl lg:text-4xl leading-none font-bold tracking-tighter">REDCLIFF</span>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={onToggleTheme} className="p-4 border border-white/5 rounded-2xl bg-[#0b1120] hover:bg-white/10 transition-all shadow-xl">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
          <button onClick={onLogout} className="px-6 py-4 border border-rose-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all bg-[#0b1120] text-rose-500 shadow-xl leading-none flex items-center gap-4">
            <LogOut size={18} /> <span className="hidden sm:inline">TERMINATE SESSION</span>
          </button>
        </div>
      </header>
      <div className="flex-1 p-6 sm:p-12 overflow-y-auto custom-scrollbar no-scrollbar">
        <div className="max-w-[1700px] mx-auto">
          <div className="flex p-1.5 bg-[#0b1120]/80 backdrop-blur-3xl rounded-[3rem] border border-white/5 mb-16 shadow-3xl gap-1.5 sticky top-0 z-[110] overflow-x-auto no-scrollbar">
            {[
              { id: 'Overview', icon: Monitor },
              { id: 'Menu', icon: Layers },
              { id: 'History', icon: FilePieChart },
              { id: 'Settings', icon: SettingsIcon }
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveSubTab(tab.id)} className={`flex-1 min-w-[160px] py-6 rounded-[2.5rem] text-[11px] lg:text-[12px] font-black uppercase tracking-[0.5em] transition-all leading-none flex items-center justify-center gap-5 ${activeSubTab === tab.id ? 'bg-amber-500 text-white shadow-3xl scale-[1.03]' : 'text-slate-700 hover:text-slate-100'}`}>
                <tab.icon size={20} /> {tab.id}
              </button>
            ))}
          </div>
          <div className="pb-32">{renderContent()}</div>
        </div>
      </div>
      
      {showModal && editingItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-black/98 backdrop-blur-3xl animate-enter">
          <GlassCard className="w-full max-w-3xl p-10 lg:p-16 bg-[#0b1120] relative !rounded-[5rem] border-white/10 shadow-3xl border-t-[12px] border-t-amber-500/20 text-left overflow-y-auto max-h-[95vh] no-scrollbar">
            <div className="flex justify-between items-start mb-16">
                <div className="space-y-3">
                  <h3 className="text-5xl lg:text-7xl font-black text-white uppercase tracking-tighter leading-none">{editingItem.id ? 'Edit Entry' : 'New Registry'}</h3>
                  <p className="text-[12px] font-black text-slate-700 uppercase tracking-[0.6em]">Cloud Inventory Node Synchronization</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-5 bg-white/5 rounded-2xl text-slate-700 hover:text-white transition-all"><X size={32} /></button>
            </div>
            
            <div className="flex flex-col lg:flex-row gap-16">
              <div className="flex-1 space-y-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <div className="space-y-5">
                        <label className="text-[11px] font-black text-slate-600 uppercase tracking-widest leading-none">Registry Name</label>
                        <input type="text" className="w-full bg-slate-950 border border-white/10 px-8 py-6 rounded-[2rem] text-[16px] font-black text-white outline-none focus:border-amber-500/50 shadow-inner" value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} />
                    </div>
                    <div className="space-y-5">
                        <label className="text-[11px] font-black text-slate-600 uppercase tracking-widest leading-none">Retail Price (₹)</label>
                        <input type="number" className="w-full bg-slate-950 border border-white/10 px-8 py-6 rounded-[2rem] text-[16px] font-black text-amber-500 outline-none focus:border-amber-500 shadow-inner" value={editingItem.price || ''} onChange={e => setEditingItem({...editingItem, price: Number(e.target.value)})} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <div className="space-y-5">
                        <label className="text-[11px] font-black text-slate-600 uppercase tracking-widest leading-none">Category Node</label>
                        <select className="w-full bg-slate-950 border border-white/10 px-8 py-6 rounded-[2rem] text-[16px] font-black text-white outline-none appearance-none" value={editingItem.category} onChange={e => setEditingItem({...editingItem, category: e.target.value as ItemCategory})}>
                            {Object.values(ItemCategory).map(cat => <option key={cat} value={cat}>{cat.toUpperCase()}</option>)}
                        </select>
                    </div>
                    <div className="space-y-5">
                        <label className="text-[11px] font-black text-slate-600 uppercase tracking-widest leading-none">Dietary Tag</label>
                        <div className="flex gap-4">
                            <button onClick={() => setEditingItem({...editingItem, isVeg: true})} className={`flex-1 py-5 rounded-2xl font-black ${editingItem.isVeg ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-700'}`}>VEG</button>
                            <button onClick={() => setEditingItem({...editingItem, isVeg: false})} className={`flex-1 py-5 rounded-2xl font-black ${!editingItem.isVeg ? 'bg-rose-500 text-white' : 'bg-white/5 text-slate-700'}`}>NON-VEG</button>
                        </div>
                    </div>
                </div>

                <button onClick={() => {
                   if (!editingItem?.name) return;
                   onUpdateMenu({
                    id: editingItem.id || `m-${Date.now()}`,
                    name: editingItem.name!,
                    price: parseVal(editingItem.price),
                    category: editingItem.category || ItemCategory.FOOD,
                    isVeg: editingItem.isVeg ?? true,
                    image: editingItem.image || '',
                    description: editingItem.description || ''
                   } as MenuItem);
                   setShowModal(false);
                }} className="w-full bg-amber-500 text-white py-8 rounded-[4rem] font-black uppercase text-[15px] tracking-[0.6em] premium-btn border-b-[12px] border-amber-950 leading-none mt-10 flex items-center justify-center gap-8 active:scale-95 transition-all">
                    <ShieldCheck size={32} /> COMMIT TO CLOUD
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default AdminView;