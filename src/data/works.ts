export interface WorkItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  problem: string;
  solution: string;
  highlights: string[];
  liveUrl?: string;
  availabilityLabel?: string;
  previewImage?: string;
  previewType: 'screenshot' | 'coded-cms';
  relatedServices: string[];
}

export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'bismika-interior',
    index: '01',
    title: 'Bismika Interior',
    category: 'Website Bisnis · Desain Interior',
    year: '2025',
    problem:
      'Calon klien interior sering ragu memulai konsultasi karena spesifikasi material dan gambaran estimasi biaya sulit dipahami dari galeri foto statis.',
    solution:
      'Website bergaya Modern Classic Minimalist dengan hotspot material interaktif, struktur RAB transparan, slider Before/After proyek, dan alur konsultasi langsung ke WhatsApp.',
    highlights: [
      'Hotspot Material Interaktif',
      'RAB Transparan',
      'Slider Before / After',
      'Konsultasi WhatsApp',
    ],
    liveUrl: 'https://bismika-interior.vercel.app/',
    previewImage: '/works/bismika-interior.png',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital', 'ui-ux-design-system'],
  },
  {
    id: 'ap-project',
    index: '02',
    title: 'AP Project',
    category: 'Website Layanan · Wedding & Event Organizer',
    year: '2025',
    problem:
      'Calon pengantin di Sukabumi kesulitan membandingkan skala paket acara berdasarkan jumlah tamu sebelum menghubungi tim Wedding Organizer.',
    solution:
      'Website Wedding & Event Organizer dengan filter portofolio berdasarkan kategori acara serta kalkulator simulasi budget tamu yang langsung terhubung ke ekspor ringkasan WhatsApp.',
    highlights: [
      'Filter Portofolio Acara',
      'Kalkulator Simulasi Budget Tamu',
      'Ekspor Ringkasan ke WhatsApp',
    ],
    liveUrl: 'https://aprooject.vercel.app/',
    previewImage: '/works/ap-project.png',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital', 'ui-ux-design-system'],
  },
  {
    id: 'temuruang',
    index: '03',
    title: 'Temuruang',
    category: 'Web Katalog · Shoppable Interior Gallery',
    year: '2025',
    problem:
      'Pengunjung yang menyukai referensi penataan ruang sering kehilangan jejak produk furnitur dan dekorasi yang ingin mereka beli.',
    solution:
      'Galeri inspirasi desain interior shoppable yang menghubungkan setiap elemen ruang langsung ke tautan marketplace secara rapi dan cepat diakses.',
    highlights: [
      'Galeri Interior Shoppable',
      'Direct Link ke Marketplace',
      'Navigasi Kategori Ringkas',
    ],
    liveUrl: 'https://temuruang-web.vercel.app/',
    previewImage: '/works/temuruang.png',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital', 'digital-graphic-visual'],
  },
  {
    id: 'katalog-retail-cms',
    index: '04',
    title: 'Katalog Retail & CMS Stok',
    category: 'Website Katalog & Sistem Internal',
    year: '2025',
    problem:
      'Pengelolaan stok pakaian dan seragam yang terpisah dari katalog publik menyebabkan informasi ketersediaan produk sering terlambat diperbarui.',
    solution:
      'Website katalog pakaian/seragam bergaya monokrom dengan redirect pembelian ke Shopee serta CMS manajemen stok internal (Barang Masuk, Keluar, dan Stock Opname).',
    highlights: [
      'Katalog Monokrom & Redirect Shopee',
      'CMS Stok In / Out / Opname',
      'Ringkasan Riwayat Pergerakan',
    ],
    availabilityLabel: 'Demo Tersedia saat Diskusi',
    previewType: 'coded-cms',
    relatedServices: ['website-produk-digital', 'ui-ux-design-system', 'digital-graphic-visual'],
  },
];
