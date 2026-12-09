import type { KeyboardEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { GlassPanel } from '@/components/ui/glass-panel';
import { cn } from '@/lib/cn';

export interface SearchBoxOption {
  id: string;
  label: string;
  detail?: string;
}

interface SearchBoxProps {
  label: string;
  placeholder: string;
  query: string;
  onQueryChange: (query: string) => void;
  options: SearchBoxOption[];
  onSelect: (id: string) => void;
  selectedId?: string;
  selectedLabel?: string;
  emptyMessage?: string;
}

export function SearchBox({
  label,
  placeholder,
  query,
  onQueryChange,
  options,
  onSelect,
  selectedId,
  selectedLabel,
  emptyMessage = 'No matches',
}: SearchBoxProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listId = useId();

  useEffect(() => {
    setActiveIndex(-1);
  }, [options]);

  useEffect(() => {
    if (!open || activeIndex < 0) {
      return;
    }
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        dismiss();
      }
    }

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, onQueryChange]);

  function dismiss() {
    setOpen(false);
    setActiveIndex(-1);
    onQueryChange('');
  }

  function choose(id: string) {
    onSelect(id);
    dismiss();
    rootRef.current?.querySelector('input')?.blur();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss();
      event.currentTarget.blur();
      return;
    }
    if (event.key === 'Enter') {
      const index = activeIndex >= 0
        ? activeIndex
        : 0;
      const option = options[index];
      if (option && (activeIndex >= 0 || query.trim())) {
        event.preventDefault();
        choose(option.id);
      }
    }
  }

  const fieldValue = open
    ? query
    : (selectedLabel ?? query);

  return (
    <div ref={rootRef} className={cn('relative', open && 'z-20')}>
      <GlassPanel className={cn('px-4 py-2', open && 'border-amber/40')}>
        <label htmlFor={inputId} className="block text-xs tracking-wide text-fog-dim uppercase">
          {label}
        </label>
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          value={fieldValue}
          placeholder={placeholder}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setOpen(true);
          }}
          onPointerDown={() => setOpen(true)}
          onFocus={() => setOpen(true)}
          onBlur={(event) => {
            if (rootRef.current?.contains(event.relatedTarget as Node)) {
              return;
            }
            dismiss();
          }}
          onKeyDown={onKeyDown}
          className="mt-2 w-full bg-transparent text-sm text-fog outline-none placeholder:text-fog-dim"
        />
      </GlassPanel>
      {open
        ? (
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              className="absolute inset-x-0 top-full z-30 mt-2 max-h-48 overflow-y-auto rounded-xl border border-glass-border bg-sky-deep p-2"
            >
              {options.length === 0
                ? <p className="px-4 py-2 text-sm text-fog-dim">{emptyMessage}</p>
                : options.map((option, index) => {
                    const marked = activeIndex >= 0
                      ? index === activeIndex
                      : option.id === selectedId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="option"
                        data-index={index}
                        aria-selected={marked}
                        className={cn(
                          'flex w-full items-center justify-between gap-4 rounded-xl px-4 py-2 text-left text-sm transition',
                          marked ? 'bg-amber/15 text-amber' : 'text-fog hover:bg-white/5',
                        )}
                        onPointerDown={(event) => event.preventDefault()}
                        onClick={() => choose(option.id)}
                      >
                        <span>{option.label}</span>
                        {option.detail
                          ? <span className="shrink-0 text-xs text-fog-dim">{option.detail}</span>
                          : null}
                      </button>
                    );
                  })}
            </div>
          )
        : null}
    </div>
  );
}
