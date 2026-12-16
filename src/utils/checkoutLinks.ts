import { STUDIO } from '../data/studio';
import type { ServiceAddon, ServiceItem, ServiceTier } from '../data/services';
import { formatRupiah } from './format';

export interface OrderSummaryInput {
  service: ServiceItem;
  tier: ServiceTier;
  selectedAddons: ServiceAddon[];
  totalPrice: number;
}

function buildOrderMessageText({
  service,
  tier,
  selectedAddons,
  totalPrice,
}: OrderSummaryInput): string {
  const addonLines =
    selectedAddons.length > 0
      ? selectedAddons
          .map((addon) => `- ${addon.name} (+${formatRupiah(addon.price)})`)
          .join('\n')
      : '- Tidak ada add-on tambahan';

  return [
    'Halo Veyora Creative Studio,',
    '',
    'Saya ingin mendiskusikan rencana proyek dengan rincian paket berikut:',
    '',
    `Layanan: ${service.name}`,
    `Level Paket: ${tier.name} (${formatRupiah(tier.price)} · Estimasi ${tier.duration})`,
    'Add-On Terpilih:',
    addonLines,
    '',
    `Estimasi Total: ${formatRupiah(totalPrice)}`,
    '',
    'Mohon info ketersediaan jadwal dan langkah selanjutnya. Terima kasih.',
  ].join('\n');
}

export function buildWhatsAppOrderUrl(input: OrderSummaryInput): string {
  const text = buildOrderMessageText(input);
  return `${STUDIO.contact.whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export function buildEmailOrderUrl(input: OrderSummaryInput): string {
  const subject = `Permintaan Proyek — ${input.service.name} (${input.tier.name})`;
  const body = buildOrderMessageText(input);
  return `mailto:${STUDIO.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGeneralWhatsAppUrl(context?: string): string {
  const text = context
    ? `Halo Veyora Creative Studio, saya ingin berdiskusi terkait ${context}.`
    : 'Halo Veyora Creative Studio, saya ingin mendiskusikan kebutuhan website / produk digital untuk bisnis saya.';
  return `${STUDIO.contact.whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export function buildOfflineConsultationWhatsAppUrl(params?: {
  city?: string;
  requestCode?: string;
  dateLabel?: string;
  timeSlot?: string;
}): string {
  if (params?.requestCode) {
    const lines = [
      'Halo Veyora Creative Studio,',
      '',
      `Saya baru saja mengajukan jadwal konsultasi offline dengan kode *${params.requestCode}*:`,
      `- Kota: ${params.city ?? '-'}`,
      `- Jadwal: ${params.dateLabel ?? '-'} pukul ${params.timeSlot ?? '-'} WIB`,
      '',
      'Mohon konfirmasi ketersediaannya ya. Terima kasih.',
    ];
    return `${STUDIO.contact.whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  const cityPart = params?.city ? ` di area ${params.city}` : '';
  const text = `Halo Veyora Creative Studio, saya ingin menjadwalkan konsultasi offline (tatap muka)${cityPart}. Mohon info jadwal yang tersedia.`;
  return `${STUDIO.contact.whatsappUrl}?text=${encodeURIComponent(text)}`;
}
