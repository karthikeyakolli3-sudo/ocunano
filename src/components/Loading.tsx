import React from 'react';

export function Loading({ text = 'Loading...', className = '' }: { text?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center h-full ${className}`}>
      <div className="w-16 h-16 border-4 border-brand-blue border-t-0 rounded-full animate-spin mb-6" />
      <p className="text-slate-300 text-sm">{text}</p>
    </div>
  );
}