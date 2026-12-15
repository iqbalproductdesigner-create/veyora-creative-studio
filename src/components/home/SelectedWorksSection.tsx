import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Lock, PackageCheck } from 'lucide-react';
import { SELECTED_WORKS, type WorkItem } from '../../data/works';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { FadeIn } from '../motion/FadeIn';
import { EDITORIAL_EASE, RevealText } from '../motion/RevealText';

function CodedCmsPreview() {
  const rows = [
    { sku: 'SRG-014', name: 'Kemeja Seragam Drill — Hitam (L)', inOut: '+24 In', stock: 86, status: 'Aman' },
    { sku: 'SRG-021', name: 'Polo Pique Kantor — Slate (M)', inOut: '-12 Out', stock: 34, status: 'Aman' },
    { sku: 'SRG-039', name: 'Jaket Lapangan Canvas — Charcoal (XL)', inOut: 'Opname', stock: 9, status: 'Menipis' },
    { sku: 'SRG-044', name: 'Celana Kerja Twill — Hitam (32)', inOut: '+40 In', stock: 62, status: 'Aman' },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-surface-base p-5 sm:p-7">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-primary text-text-on-dark">
            <PackageCheck size={15} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs font-semibold text-text-primary">Katalog Retail &amp; CMS Stok</p>
            <p className="text-[11px] text-text-secondary">Sinkronisasi Katalog · In / Out / Opname</p>
          </div>
        </div>
        <span className="rounded border border-border-subtle bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-brand-accent">
          Admin Stok
        </span>
      </div>

      {/* KPI Strip */}
      <div className="my-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-3">
          <p className="text-[11px] text-text-secondary">Total SKU Aktif</p>
          <p className="mt-1 font-mono text-base font-medium tabular-nums text-text-primary">128</p>
        </div>
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-3">
          <p className="text-[11px] text-text-secondary">Stok Masuk (7h)</p>
          <p className="mt-1 font-mono text-base font-medium tabular-nums text-text-primary">+240</p>
        </div>
        <div className="rounded-lg border border-border-subtle bg-surface-muted p-3">
          <p className="text-[11px] text-text-secondary">Perlu Restok</p>
          <p className="mt-1 font-mono text-base font-medium tabular-nums text-text-primary">4 SKU</p>
        </div>
      </div>

      {/* Stock Table */}
      <div className="overflow-hidden rounded-lg border border-border-subtle">
        <div className="grid grid-cols-12 border-b border-border-subtle bg-surface-muted px-3 py-2 text-[11px] font-medium text-text-secondary">
          <span className="col-span-6">Produk</span>
          <span className="col-span-3 text-right">Mutasi</span>
          <span className="col-span-3 text-right">Sisa</span>
        </div>
        <div className="divide-y divide-border-subtle bg-surface-base">
          {rows.map((row) => (
            <div key={row.sku} className="grid grid-cols-12 items-center px-3 py-2 text-xs">
              <div className="col-span-6 truncate pr-2">
                <p className="truncate font-medium text-text-primary">{row.name}</p>
                <p className="font-mono text-[10px] text-brand-accent">{row.sku}</p>
              </div>
              <span className="col-span-3 text-right font-mono text-[11px] text-text-secondary">
                {row.inOut}
              </span>
              <span className="col-span-3 text-right font-mono text-xs font-medium tabular-nums text-text-primary">
                {row.stock} pcs
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkPreviewFrame({ work }: { work: WorkItem }) {
  const [imgError, setImgError] = useState(false);

  if (work.previewType === 'coded-cms' || !work.previewImage || imgError) {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-surface-muted">
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.04 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
        >
          <CodedCmsPreview />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-surface-muted">
      <motion.img
        src={work.previewImage}
        alt={`Tampilan proyek ${work.title}`}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover object-top"
        initial={{ scale: 1.05 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
      />
    </div>
  );
}

export function SelectedWorksSection() {
  return (
    <section id="karya" className="scroll-mt-20 border-b border-border-subtle bg-surface-base">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs text-brand-accent">02 · Karya Pilihan</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
              <RevealText>Studi kasus &amp; implementasi nyata</RevealText>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary">
            Setiap proyek berangkat dari hambatan bisnis yang konkret, lalu diterjemahkan menjadi
            antarmuka yang jelas dan siap dipakai pengguna.
          </p>
        </div>

        {/* Works List */}
        <div className="divide-y divide-border-subtle">
          {SELECTED_WORKS.map((work) => (
            <article key={work.id} className="py-14 first:pt-12 last:pb-0 lg:py-16">
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                {/* Visual Preview */}
                <div className="lg:col-span-7">
                  <WorkPreviewFrame work={work} />
                </div>

                {/* Narrative */}
                <FadeIn delay={0.08} className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-brand-accent">
                      <span className="font-mono tabular-nums">{work.index} / 04</span>
                      <span>{work.category}</span>
                    </div>

                    <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-text-primary sm:text-3xl">
                      {work.title}
                    </h3>

                    <div className="mt-6 space-y-4">
                      <div>
                        <p className="text-xs font-medium text-brand-accent">Masalah</p>
                        <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                          {work.problem}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-brand-accent">Solusi</p>
                        <p className="mt-1 text-sm leading-relaxed text-text-primary">
                          {work.solution}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-6 flex flex-wrap gap-2">
                      {work.highlights.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs text-text-secondary"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action */}
                  <div className="mt-8 border-t border-border-subtle pt-6">
                    {work.liveUrl ? (
                      <a
                        href={work.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex h-11 items-center gap-2 rounded-lg border border-border-subtle bg-surface-base px-4 text-sm font-medium text-text-primary transition-colors duration-200 hover:border-brand-primary hover:bg-brand-primary hover:text-text-on-dark"
                      >
                        <span>Lihat Live Demo</span>
                        <ArrowUpRight
                          size={16}
                          strokeWidth={1.5}
                          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-subtle bg-surface-muted px-3.5 text-xs font-medium text-text-secondary">
                          <Lock size={14} strokeWidth={1.5} className="text-brand-accent" />
                          <span>{work.availabilityLabel ?? 'Demo Tersedia saat Diskusi'}</span>
                        </span>
                        <a
                          href={buildGeneralWhatsAppUrl(`demo proyek ${work.title}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-link text-sm font-medium text-text-primary"
                        >
                          <span>Minta Akses Demo</span>
                          <ArrowUpRight size={15} strokeWidth={1.5} />
                        </a>
                      </div>
                    )}
                  </div>
                </FadeIn>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
