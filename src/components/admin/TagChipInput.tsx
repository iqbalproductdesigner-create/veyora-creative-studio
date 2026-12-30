import { type KeyboardEvent, useState } from 'react';
import { Plus, X } from 'lucide-react';

interface TagChipInputProps {
  label: string;
  helperText?: string;
  values: string[];
  placeholder?: string;
  onChange: (next: string[]) => void;
}

export function TagChipInput({
  label,
  helperText,
  values,
  placeholder = 'Ketik item lalu tekan Enter...',
  onChange,
}: TagChipInputProps) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) {
      onChange([...values, clean]);
    }
    setDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    } else if (e.key === 'Backspace' && !draft && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  const removeItem = (idx: number) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="block text-xs font-medium text-text-primary">{label}</label>
      {helperText && <p className="mt-0.5 text-[11px] text-text-secondary">{helperText}</p>}

      <div className="mt-1.5 rounded-lg border border-border-subtle bg-surface-base p-2 focus-within:border-brand-primary">
        {values.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {values.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-primary"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label={`Hapus ${item}`}
                  className="text-text-secondary transition-colors hover:text-red-700"
                >
                  <X size={12} strokeWidth={1.75} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="h-7 flex-1 bg-transparent px-1 text-xs text-text-primary placeholder:text-brand-accent/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={addItem}
            disabled={!draft.trim()}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-border-subtle bg-surface-muted px-2.5 text-[11px] font-medium text-text-primary transition-colors hover:border-brand-primary disabled:opacity-40"
          >
            <Plus size={12} strokeWidth={1.75} />
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </div>
  );
}
