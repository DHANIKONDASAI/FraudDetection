import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, title, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`glass-panel p-6 rounded-2xl border border-slate-800/80 transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:bg-slate-900/60 gradient-border-glow' : ''
      } ${className}`}
    >
      {title && (
        <h3 className="text-lg font-bold text-slate-100 mb-4 tracking-tight border-b border-slate-800/60 pb-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};
