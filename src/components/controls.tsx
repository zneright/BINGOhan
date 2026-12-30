import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useText } from '../lib/i18n';

interface SwitchProps {
  checked: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
  className?: string;
}

export function Switch({ checked, onChange, children, className = '' }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex min-h-10 w-full items-center justify-between gap-3 text-left font-semibold ${className}`}
    >
      <span className="flex items-center gap-2">{children}</span>
      <span className="flex items-center gap-2">
        <span className="text-sm font-bold">{checked ? 'ON' : 'OFF'}</span>
        <span
          className={`h-6 w-11 rounded-full border p-0.5 transition-colors ${
            checked ? 'border-transparent bg-accent' : 'border-line bg-well'
          }`}
        >
          <span
            className={`block size-4.5 rounded-full transition-transform ${
              checked ? 'translate-x-5 bg-accent-ink' : 'bg-muted'
            }`}
          />
        </span>
      </span>
    </button>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 segmented border border-line bg-well p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`flex min-h-9 flex-1 items-center segment justify-center gap-2 px-3 font-semibold whitespace-nowrap ${
            option.value === value ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** Stays in place under the title while the rest scrolls. */
  bar?: ReactNode;
}

/** Native dialog: focus stays inside, Esc closes it, and it works in fullscreen. */
export function Modal({ title, onClose, children, className = 'max-w-2xl', bar }: ModalProps) {
  const t = useText();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`panel m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-hidden text-ink ${className}`}
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 className="font-display text-xl">{title}</h2>
          <button type="button" className="btn px-2.5" aria-label={t.close} onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {bar}
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}
