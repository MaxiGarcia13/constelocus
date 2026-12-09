import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type GlassPanelProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function GlassPanel({ children, className, ...props }: GlassPanelProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-glass-border bg-glass backdrop-blur-md',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
