import React from 'react';

interface DashboardCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const GlassCard: React.FC<DashboardCardProps> = ({ children, className = '', onClick, style }) => {
  return (
    <div 
      onClick={onClick}
      style={style}
      className={`glass-card rounded-[2rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${className} ${onClick ? 'cursor-pointer hover:scale-[1.015] active:scale-[0.985]' : ''}`}
    >
      {children}
    </div>
  );
};