import { useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Link2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { resolveImage } from '@/content/images';
import { optimizeImage } from './images';

export const inputClass =
  'w-full rounded-xl border border-ocean-200 bg-white px-3 py-2 text-sm text-ocean-900 focus:outline-none focus:border-ocean-500 focus:ring-2 focus:ring-ocean-100';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wide text-ocean-600 mb-1">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-ocean-400 mt-1">{hint}</span> : null}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} resize-y`}
      />
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-3 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-ocean-500' : 'bg-ocean-200'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
      <span className="text-sm text-ocean-800">{label}</span>
    </label>
  );
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ocean-100 bg-white p-5 shadow-sm space-y-4">
      {title || actions ? (
        <div className="flex items-center justify-between gap-3">
          {title ? <h3 className="font-display text-lg font-semibold text-ocean-900">{title}</h3> : <span />}
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  suggestions = [],
  maxDimension,
  targetBytes,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
  maxDimension?: number;
  targetBytes?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await optimizeImage(file, maxDimension, targetBytes));
      toast.success('Imagen lista. Se subirá al publicar.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo procesar la imagen');
    } finally {
      setBusy(false);
    }
  };

  const uniqueSuggestions = Array.from(new Set(suggestions.filter((s) => s && !s.startsWith('data:'))));
  const isPending = value.startsWith('data:');

  return (
    <Field label={label}>
      <div
        className={`rounded-2xl border-2 border-dashed p-3 transition-colors ${
          dragging ? 'border-ocean-500 bg-ocean-50' : 'border-ocean-100'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files[0]);
        }}
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-40 h-32 shrink-0 overflow-hidden rounded-xl bg-ocean-50">
            {value ? (
              <img src={resolveImage(value)} alt="" className="h-full w-full object-cover" />
            ) : null}
            {isPending ? (
              <span className="absolute bottom-1 left-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-semibold text-amber-950">
                Nueva · sin publicar
              </span>
            ) : null}
          </div>
          <div className="flex flex-1 flex-col gap-2 text-sm">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ocean-500 px-3 py-2 font-medium text-white hover:bg-ocean-600 disabled:opacity-60"
            >
              <ImagePlus className="h-4 w-4" />
              {busy ? 'Procesando…' : 'Subir foto'}
            </button>
            <p className="text-xs text-ocean-400">o arrastra una imagen aquí. Se optimiza automáticamente.</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowUrl((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-ocean-200 px-2 py-1 text-xs text-ocean-700 hover:bg-ocean-50"
              >
                <Link2 className="h-3 w-3" /> Usar URL
              </button>
              {uniqueSuggestions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowPicker((v) => !v)}
                  className="rounded-lg border border-ocean-200 px-2 py-1 text-xs text-ocean-700 hover:bg-ocean-50"
                >
                  Elegir imagen existente
                </button>
              ) : null}
            </div>
            {showUrl ? (
              <input
                value={isPending ? '' : value}
                placeholder="https://… o uploads/archivo.webp"
                onChange={(e) => onChange(e.target.value.trim())}
                className={inputClass}
              />
            ) : null}
          </div>
        </div>
        {showPicker ? (
          <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
            {uniqueSuggestions.map((src) => (
              <button
                type="button"
                key={src}
                onClick={() => {
                  onChange(src);
                  setShowPicker(false);
                }}
                className={`aspect-square overflow-hidden rounded-lg border-2 ${
                  src === value ? 'border-ocean-500' : 'border-transparent hover:border-ocean-200'
                }`}
              >
                <img src={resolveImage(src)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
    </Field>
  );
}

/** Editor genérico de listas (párrafos, servicios, etc.). */
export function ListEditor<T>({
  items,
  onChange,
  renderItem,
  createItem,
  addLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, update: (item: T) => void, index: number) => ReactNode;
  createItem: () => T;
  addLabel: string;
}) {
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2 items-start">
          <div className="flex-1 min-w-0">
            {renderItem(
              item,
              (updated) => onChange(items.map((it, i) => (i === index ? updated : it))),
              index
            )}
          </div>
          <div className="flex shrink-0 gap-1 pt-1">
            <IconButton label="Subir" onClick={() => move(index, -1)} disabled={index === 0}>
              <ArrowUp className="h-4 w-4" />
            </IconButton>
            <IconButton label="Bajar" onClick={() => move(index, 1)} disabled={index === items.length - 1}>
              <ArrowDown className="h-4 w-4" />
            </IconButton>
            <IconButton label="Eliminar" danger onClick={() => onChange(items.filter((_, i) => i !== index))}>
              <Trash2 className="h-4 w-4" />
            </IconButton>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, createItem()])}
        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-ocean-300 px-3 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
      >
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}

export function IconButton({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border p-1.5 transition-colors disabled:opacity-30 ${
        danger
          ? 'border-red-200 text-red-600 hover:bg-red-50'
          : 'border-ocean-200 text-ocean-600 hover:bg-ocean-50'
      }`}
    >
      {children}
    </button>
  );
}
