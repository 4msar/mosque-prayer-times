import { LocateFixed } from 'lucide-react';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

interface FloatingButtonProps {
  onClick: () => void;
  className?: string;
  style?: CSSProperties;
}

export const FloatingButton = ({ onClick, className, style }: FloatingButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={cn(
        'absolute bottom-6 right-6 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-lg ring-1 ring-border transition-transform hover:scale-105 hover:bg-muted active:scale-95 motion-reduce:transition-none',
        className
      )}
      aria-label="Center map on my location"
    >
      <LocateFixed className="h-5 w-5" aria-hidden />
    </button>
  );
};
