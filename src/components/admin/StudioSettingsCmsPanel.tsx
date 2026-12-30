import { useEffect, useState } from 'react';
import { Info, Loader2, Save } from 'lucide-react';
import { useCms, type StudioSettings } from '../../context/CmsContext';

interface StudioSettingsCmsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function StudioSettingsCmsPanel({ onNotify }: StudioSettingsCmsPanelProps) {
  const { studio, saveCmsSection } = useCms();
  const [draft, setDraft] = useState<StudioSettings>(() => structuredClone(studio));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(studio));
  }, [studio]);

  const handleSave = async () => {
    setSaving(true);
    const digits = draft.contact.whatsappDisplay.replace(/\D/g, '');
    const waNumber = digits.startsWith('0')
      ? `62${digits.slice(1)}`
      : digits.startsWith('62')
        ? digits
        : `62${digits}`;

    const nextStudio: StudioSettings = {
      ...draft,
      contact: {
        ...draft.contact,
        whatsappNumber: waNumber,
        whatsappUrl: `https://wa.me/${waNumber}`,
      },
    };

    const { error } = await saveCmsSection('studio', nextStudio);
    setSaving(false);
    if (error) {
      onNotify('error', error);
      return;
    }
    onNotify('success', 'Pengaturan studio & kontak berhasil disimpan.');
  };

  return (
    <div className="divide-y divide-border-subtle">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Pengaturan Studio &amp; Kontak</h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Perubahan di sini langsung memperbarui Footer, About, dan tombol kontak di seluruh website.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.5} />}
          <span>Simpan Pengaturan</span>
        </button>
      </div>

      {/* Section 1: Identitas & Kontak */}
      <section className="p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-text-primary">Identitas &amp; Kontak Resmi</h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          Informasi brand dan kanal komunikasi utama yang dihubungkan ke tombol CTA.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-text-primary">Nama Studio</label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Lokasi Basis</label>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Nomor WhatsApp Pusat</label>
            <input
              type="tel"
              value={draft.contact.whatsappDisplay}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, whatsappDisplay: e.target.value },
                })
              }
              placeholder="085177881357"
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Email Resmi</label>
            <input
              type="email"
              value={draft.contact.email}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, email: e.target.value },
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 p-3.5 text-xs text-text-secondary">
              <Info size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-accent" />
              <p>
                Daftar kota konsultasi offline (<strong className="font-medium text-text-primary">{draft.offlineConsultation.cities.join(', ')}</strong>)
                kini tersinkronisasi otomatis dari tab{' '}
                <strong className="font-medium text-text-primary">Jadwal Konsultasi → Kota &amp; Staff PIC</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Profil Founder */}
      <section className="p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-text-primary">Profil Founder</h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          Ditampilkan pada section Tentang Veyora dan drawer Profil &amp; Pengalaman.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-text-primary">Nama Founder</label>
            <input
              type="text"
              value={draft.founder.name}
              onChange={(e) =>
                setDraft({ ...draft, founder: { ...draft.founder, name: e.target.value } })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Peran Founder</label>
            <input
              type="text"
              value={draft.founder.role}
              onChange={(e) =>
                setDraft({ ...draft, founder: { ...draft.founder, role: e.target.value } })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-text-primary">
              Bio Founder (Drawer Profil &amp; Pengalaman)
            </label>
            <textarea
              rows={3}
              value={draft.founder.bio}
              onChange={(e) =>
                setDraft({ ...draft, founder: { ...draft.founder, bio: e.target.value } })
              }
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
