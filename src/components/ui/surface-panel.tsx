import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type SurfacePanelProps = HTMLAttributes<HTMLDivElement> & {
  tone?: 'low' | 'default' | 'high' | 'lowest';
  framed?: boolean;
};

const TONE_CLASS = {
  lowest: 'bg-surface-container-lowest',
  low: 'bg-surface-container-low',
  default: 'bg-surface-container',
  high: 'bg-surface-container-high',
} as const;

export function SurfacePanel({
  children,
  className,
  tone = 'default',
  framed = true,
  ...props
}: SurfacePanelProps) {
  return (
    <div
      className={cn(
        'rounded-md',
        framed && 'border border-outline-variant',
        TONE_CLASS[tone],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
