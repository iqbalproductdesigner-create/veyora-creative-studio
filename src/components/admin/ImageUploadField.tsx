import { type DragEvent, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  value: string;
  folder?: string;
  required?: boolean;
  compact?: boolean;
  onChange: (url: string) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function extractFileName(url: string): string {
  if (!url) return '';
  try {
    const clean = url.split('?')[0];
    const parts = clean.split('/');
    return decodeURIComponent(parts[parts.length - 1] || url);
  } catch {
    return url;
  }
}

export function ImageUploadField({
  label,
  helperText,
  value,
  folder = 'works',
  required = false,
  compact = false,
  onChange,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileMeta, setUploadingFileMeta] = useState<{
    name: string;
    size: number;
  } | null>(null);
  const [uploadedSizeLabel, setUploadedSizeLabel] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showUrlFallback, setShowUrlFallback] = useState(false);

  const uploadFile = async (file: File) => {
    setErrorMsg(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMsg('Format file tidak didukung. Gunakan PNG, JPG, WebP, atau SVG.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(`Ukuran file (${formatFileSize(file.size)}) melebihi batas maksimal 5 MB.`);
      return;
    }
    if (!supabase) {
      setErrorMsg('Supabase Storage belum terkonfigurasi.');
      return;
    }

    setUploading(true);
    setUploadingFileMeta({ name: file.name, size: file.size });
    setUploadProgress(18);

    const progressTimer = window.setInterval(() => {
      setUploadProgress((prev) => (prev < 86 ? prev + 12 : prev));
    }, 180);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
      const safeStem = file.name
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'image';
      const storagePath = `${folder}/${Date.now()}-${safeStem}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('cms-media')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type,
        });

      window.clearInterval(progressTimer);

      if (uploadError) {
        setErrorMsg(uploadError.message || 'Gagal mengunggah gambar ke Supabase Storage.');
        setUploading(false);
        setUploadingFileMeta(null);
        setUploadProgress(0);
        return;
      }

      setUploadProgress(100);
      const { data: publicUrlData } = supabase.storage.from('cms-media').getPublicUrl(storagePath);

      setUploadedSizeLabel(formatFileSize(file.size));
      onChange(publicUrlData.publicUrl);

      window.setTimeout(() => {
        setUploading(false);
        setUploadingFileMeta(null);
        setUploadProgress(0);
      }, 240);
    } catch {
      window.clearInterval(progressTimer);
      setErrorMsg('Terjadi kesalahan jaringan saat mengunggah gambar.');
      setUploading(false);
      setUploadingFileMeta(null);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

  const handleRemove = () => {
    setErrorMsg(null);
    setUploadedSizeLabel(null);
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <label htmlFor={inputId} className="block text-xs font-medium text-text-primary">
            {label} {required && <span className="text-red-600">*</span>}
          </label>
          {helperText && <p className="mt-0.5 text-[11px] text-text-secondary">{helperText}</p>}
        </div>

        <button
          type="button"
          onClick={() => setShowUrlFallback((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-text-secondary transition-colors hover:text-text-primary"
        >
          <Link2 size={12} strokeWidth={1.5} />
          <span>{showUrlFallback ? 'Tutup input URL' : 'Pakai URL manual'}</span>
        </button>
      </div>

      {/* HCIS-Inspired Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed text-center transition-colors duration-150 ${
          compact ? 'px-4 py-4' : 'px-6 py-7'
        } ${
          dragging
            ? 'border-brand-primary bg-surface-muted'
            : 'border-border-subtle bg-surface-muted/40 hover:border-brand-accent hover:bg-surface-muted/70'
        }`}
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void uploadFile(file);
            }
          }}
        />
        <UploadCloud size={compact ? 18 : 22} strokeWidth={1.5} className="text-brand-accent" />
        <p className="mt-2 text-xs text-text-secondary">
          Drag &amp; drop gambar di sini atau{' '}
          <span className="font-semibold text-text-primary underline underline-offset-2">
            Pilih File
          </span>
        </p>
        <p className="mt-1 text-[11px] text-brand-accent">
          Format didukung: PNG, JPG, WebP, SVG (maks. 5 MB)
        </p>
      </div>

      {/* Uploading State Card with Progress Bar (matches HCIS Figma 155:65769) */}
      {uploading && uploadingFileMeta && (
        <div className="rounded-xl border border-border-subtle bg-surface-base p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-primary">
                <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-text-primary">
                  {uploadingFileMeta.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-text-secondary">
                  Mengunggah… {uploadProgress}% ({formatFileSize(uploadingFileMeta.size)})
                </p>
              </div>
            </div>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-brand-primary transition-[width] duration-200 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Uploaded File Preview Card (matches HCIS Figma 155:65854) */}
      {!uploading && value && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-base p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-surface-muted">
              <img
                src={value}
                alt={`Preview ${label}`}
                className="h-full w-full object-cover object-top"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-text-primary">
                {extractFileName(value)}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-text-secondary">
                <span className="inline-flex items-center gap-1">
                  <ImageIcon size={11} strokeWidth={1.5} className="text-brand-accent" />
                  {uploadedSizeLabel ?? (value.startsWith('http') ? 'Cloud Storage' : 'Aset Lokal')}
                </span>
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-0.5 text-text-primary hover:underline"
                >
                  <span>Lihat</span>
                  <ExternalLink size={10} strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Hapus ${label}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Optional Manual URL Fallback */}
      {showUrlFallback && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... atau /works/nama-file.png"
          className="h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary focus:border-brand-primary focus:outline-none"
        />
      )}

      {errorMsg && (
        <p className="inline-flex items-center gap-1.5 text-xs text-red-700">
          <AlertCircle size={13} strokeWidth={1.75} className="shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
}
