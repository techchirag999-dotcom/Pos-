import React, { useState, useEffect } from 'react';
import { Table, TableStatus } from '../types';
import { GlassCard } from './GlassCard';
import { Check, User, Receipt, Clock } from 'lucide-react';

interface TableGridProps {
  tables: Table[];
  onTableSelect: (table: Table) => void;
  selectedTableId?: string;
  columns?: number; 
}

const TableTimer: React.FC<{ startTime: number | string }> = ({ startTime }) => {
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    const update = () => {
      const start = typeof startTime === 'string' ? new Date(startTime).getTime() : startTime;
      if (!start || isNaN(start)) return;
      
      const seconds = Math.floor((Date.now() - start) / 1000);
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      setElapsed(`${m}:${s.toString().padStart(2, '0')}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="flex items-center gap-2 bg-black/95 px-3 py-1.5 rounded-full border border-amber-500/40 backdrop-blur-3xl shadow-2xl">
      <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.8)]"></div>
      <span className="text-[10px] sm:text-[13px] font-black text-white tabular-nums tracking-tighter">{elapsed}</span>
    </div>
  );
};

export const TableGrid: React.FC<TableGridProps> = ({ tables, onTableSelect, selectedTableId, columns }) => {
  const getStatusConfig = (status: TableStatus) => {
    switch (status) {
      case TableStatus.FREE:
        return {
          icon: <Check size={12} strokeWidth={4} />,
          colorClass: 'text-emerald-400',
          borderClass: 'border-emerald-500/40',
          bgClass: 'bg-emerald-500/10'
        };
      case TableStatus.OCCUPIED:
        return {
          icon: <User size={12} strokeWidth={4} />,
          colorClass: 'text-amber-400',
          borderClass: 'border-amber-500/50',
          bgClass: 'bg-amber-500/10'
        };
      case TableStatus.BILL_REQUESTED:
        return {
          icon: <Receipt size={12} strokeWidth={4} />,
          colorClass: 'text-rose-400',
          borderClass: 'border-rose-400/60 animate-pulse',
          bgClass: 'bg-rose-400/20'
        };
      default:
        return { icon: <Clock size={12} />, colorClass: 'text-slate-400', borderClass: 'border-white/10', bgClass: 'bg-white/10' };
    }
  };

  const gridClass = columns === 3 
    ? "grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10" 
    : "grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-5 sm:gap-8";

  const renderSection = (items: Table[], title: string) => (
    <div className="space-y-8 sm:space-y-12">
      <div className="flex items-center gap-6">
        <h3 className="text-[11px] sm:text-[14px] font-black uppercase tracking-[0.6em] text-slate-700 whitespace-nowrap">{title}</h3>
        <div className="h-[2px] w-full bg-white/5 shadow-inner rounded-full"></div>
      </div>
      <div className={gridClass}>
        {items.map(table => {
          const isSelected = selectedTableId === table.id;
          const config = getStatusConfig(table.status);
          const tableTotal = table.currentOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
          
          return (
            <GlassCard 
              key={table.id}
              onClick={() => onTableSelect(table)}
              className={`group relative aspect-[1/1] flex flex-col items-center justify-center p-6 sm:p-10 !border-2 transition-all duration-500 rounded-[2rem] sm:rounded-[3rem] ${
                isSelected 
                  ? `border-amber-500 ring-[15px] ring-amber-500/10 bg-amber-500/20 scale-[1.08] z-20 shadow-[0_40px_120px_-20px_rgba(245,158,11,0.5)]` 
                  : `border-white/5 hover:border-white/20 hover:bg-white/[0.08] shadow-xl`
              }`}
            >
              <div className="absolute top-4 left-4 z-10">
                {table.occupiedSince && <TableTimer startTime={table.occupiedSince} />}
              </div>

              <div className={`absolute top-4 right-4 w-8 h-8 rounded-[1rem] border-2 flex items-center justify-center z-10 ${config.borderClass} ${config.bgClass} shadow-2xl backdrop-blur-3xl`}>
                 <span className={`${config.colorClass}`}>{config.icon}</span>
              </div>

              <div className="flex flex-col items-center select-none pt-4">
                <span className={`text-4xl sm:text-7xl font-black tracking-tighter leading-none transition-all duration-500 ${
                  isSelected ? 'text-white scale-110 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]' : 'text-slate-600 group-hover:text-slate-200'
                }`}>
                  {table.id}
                </span>
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.4em] mt-3 opacity-40">
                  {table.category}
                </span>
              </div>

              {tableTotal > 0 && (
                <div className="absolute -bottom-4 left-0 right-0 text-center animate-enter z-30">
                  <span className={`text-[15px] sm:text-[20px] font-black tracking-tighter tabular-nums px-5 py-2 rounded-2xl border-2 ${
                    isSelected 
                      ? 'bg-white text-amber-600 border-white shadow-[0_15px_40px_rgba(255,255,255,0.3)]' 
                      : 'bg-[#0f172a] text-amber-500 border-amber-500/30 shadow-2xl'
                  }`}>
                    ₹{tableTotal.toLocaleString()}
                  </span>
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-16 sm:space-y-24 pb-48">
      {renderSection(tables.filter(t => t.category === 'General'), "MAIN DINING SECTOR")}
      {renderSection(tables.filter(t => t.category === 'Bar'), "BAR & LOUNGE AREA")}
      {renderSection(tables.filter(t => t.category === 'Cabin'), "PRIVATE CABIN SUITES")}
    </div>
  );
};