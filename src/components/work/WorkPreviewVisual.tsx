import { PackageCheck } from 'lucide-react';

interface CodedCmsPreviewProps {
  compact?: boolean;
}

export function CodedCmsPreview({ compact = false }: CodedCmsPreviewProps) {
  const rows = [
    { sku: 'SRG-014', name: 'Kemeja Seragam Drill — Hitam (L)', inOut: '+24 In', stock: 86 },
    { sku: 'SRG-021', name: 'Polo Pique Kantor — Slate (M)', inOut: '-12 Out', stock: 34 },
    { sku: 'SRG-039', name: 'Jaket Lapangan Canvas — Charcoal (XL)', inOut: 'Opname', stock: 9 },
    { sku: 'SRG-044', name: 'Celana Kerja Twill — Hitam (32)', inOut: '+40 In', stock: 62 },
  ];

  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-surface-base text-text-primary ${
        compact ? 'p-3.5 sm:p-5' : 'p-5 sm:p-8 lg:p-10'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-primary text-text-on-dark">
            <PackageCheck size={15} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs font-semibold text-text-primary">Katalog Retail &amp; CMS Stok</p>
            <p className="text-[11px] text-text-secondary">
              Sinkronisasi Katalog · In / Out / Opname
            </p>
          </div>
        </div>
        <span className="rounded border border-border-subtle bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-brand-accent">
          Admin Stok
        </span>
      </div>

      {/* KPI Strip */}
      <div className="my-3 grid grid-cols-3 gap-2.5 sm:my-4 sm:gap-3">
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-2.5 sm:p-3">
          <p className="text-[10px] text-text-secondary sm:text-[11px]">Total SKU</p>
          <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-text-primary sm:text-base">
            128
          </p>
        </div>
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-2.5 sm:p-3">
          <p className="text-[10px] text-text-secondary sm:text-[11px]">Masuk (7h)</p>
          <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-text-primary sm:text-base">
            +240
          </p>
        </div>
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-2.5 sm:p-3">
          <p className="text-[10px] text-text-secondary sm:text-[11px]">Perlu Restok</p>
          <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-text-primary sm:text-base">
            4 SKU
          </p>
        </div>
      </div>

      {/* Stock Table */}
      <div className="overflow-hidden rounded-lg border border-border-subtle">
        <div className="grid grid-cols-12 border-b border-border-subtle bg-surface-muted px-3 py-2 text-[10px] font-medium text-text-secondary sm:text-[11px]">
          <span className="col-span-6">Produk</span>
          <span className="col-span-3 text-right">Mutasi</span>
          <span className="col-span-3 text-right">Sisa</span>
        </div>
        <div className="divide-y divide-border-subtle bg-surface-base">
          {rows.map((row) => (
            <div
              key={row.sku}
              className="grid grid-cols-12 items-center px-3 py-2 text-[11px] sm:text-xs"
            >
              <div className="col-span-6 truncate pr-2">
                <p className="truncate font-medium text-text-primary">{row.name}</p>
                <p className="font-mono text-[10px] text-brand-accent">{row.sku}</p>
              </div>
              <span className="col-span-3 text-right font-mono text-[10px] text-text-secondary sm:text-[11px]">
                {row.inOut}
              </span>
              <span className="col-span-3 text-right font-mono text-[11px] font-medium tabular-nums text-text-primary sm:text-xs">
                {row.stock} pcs
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
