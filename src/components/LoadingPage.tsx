import React from 'react';
import { Loading } from './Loading';

export function LoadingPage({ text = 'Loading...', className = '' }: { text?: string; className?: string }) {
  return (
    <div className={`min-h-screen flex flex-col items-center justify-center bg-slate-950 text-brand-sage ${className}`}>
      <Loading text={text} />
    </div>
  );
}