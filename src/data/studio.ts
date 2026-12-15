export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STUDIO = {
  name: 'Veyora Creative Studio',
  wordmark: 'VEYORA',
  tagline: 'Digital Product & Web Studio',
  location: 'Sukabumi, Jawa Barat',
  serviceArea: 'Melayani klien lokal Sukabumi & remote seluruh Indonesia',
  contact: {
    whatsappDisplay: '085177881357',
    whatsappNumber: '6285177881357',
    whatsappUrl: 'https://wa.me/6285177881357',
    email: 'veyoracreativestudio7@gmail.com',
  },
  founder: {
    name: 'Muhammad Iqbal',
    role: 'Founder & Lead Product Designer',
    experienceSummary: '4+ Tahun Pengalaman Product & Enterprise UI/UX',
    bio: 'UI/UX & Product Designer di PT Transtrack Indonesia sejak Agustus 2023 dan praktisi independen sejak Maret 2022. Berpengalaman merancang arsitektur dan antarmuka sistem kompleks seperti Regist ERP (130+ menu), HCIS, VSS AI Verifier / DMS, My Task, hingga Maritime Management System.',
    enterpriseTrackRecord: [
      'Regist ERP (130+ Menu)',
      'HCIS / HRIS Platform',
      'VSS AI Verifier & DMS',
      'My Task Multi-Role',
      'Maritime Management System',
    ],
  },
} as const;

export const NAV_LINKS = [
  { label: 'Karya', href: '/#karya' },
  { label: 'Layanan', href: '/#layanan' },
  { label: 'Proses', href: '/#proses' },
  { label: 'Tentang', href: '/#tentang' },
  { label: 'FAQ', href: '/#faq' },
] as const;

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discovery',
    duration: '1–2 hari',
    description:
      'Memetakan tujuan bisnis, profil audiens, alur operasional, dan ruang lingkup proyek secara transparan sebelum menyentuh visual.',
  },
  {
    number: '02',
    title: 'Strategi & Struktur',
    duration: '1–2 hari',
    description:
      'Menyusun arsitektur informasi, alur pengguna, dan hierarki konten agar pengunjung langsung memahami nilai produk dan langkah selanjutnya.',
  },
  {
    number: '03',
    title: 'Desain UI/UX',
    duration: '2–5 hari',
    description:
      'Merancang antarmuka responsif di Figma dengan sistem komponen konsisten, keterbacaan tinggi, dan penyesuaian pada karakter brand Anda.',
  },
  {
    number: '04',
    title: 'Development & SEO',
    duration: '3–10 hari',
    description:
      'Implementasi kode bersih, cepat diakses, responsif di semua layar, dilengkapi struktur heading semantik, Open Graph, serta Basic & Local SEO.',
  },
  {
    number: '05',
    title: 'Launch & Handover',
    duration: '1–2 hari',
    description:
      'Pengujian lintas perangkat, publikasi ke server produksi, serta serah terima akses penuh beserta panduan penggunaan yang ringkas.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'durasi',
    question: 'Berapa lama estimasi pengerjaan satu proyek?',
    answer:
      'Durasi menyesuaikan ruang lingkup. Landing Page Starter umumnya selesai dalam 5–7 hari kerja, website bisnis multi-halaman dengan CMS dasar sekitar 10–14 hari kerja, sedangkan produk web kompleks atau Design System lengkap membutuhkan 14–21 hari kerja. Jadwal pasti disepakati di awal sebelum proyek berjalan.',
  },
  {
    id: 'pembayaran',
    question: 'Bagaimana sistem pembayaran dan DP di Veyora?',
    answer:
      'Pembayaran menggunakan skema bertahap yang jelas: DP 50% di awal untuk mengamankan jadwal dan memulai tahap Discovery serta Desain, lalu pelunasan 50% setelah hasil akhir disetujui dan siap dilakukan serah terima atau publikasi.',
  },
  {
    id: 'kepemilikan',
    question: 'Apakah domain dan hosting menjadi milik klien, serta ada biaya bulanan?',
    answer:
      'Ya, seluruh akun domain, repositori, dan hosting atas nama klien 100%. Untuk paket website statis/company profile yang di-deploy ke Vercel atau Cloudflare Pages, tidak ada biaya hosting bulanan wajib—Anda cukup memperpanjang biaya domain tahunan secara mandiri.',
  },
  {
    id: 'revisi',
    question: 'Bagaimana alur revisi jika ada penyesuaian?',
    answer:
      'Setiap tahap kunci (struktur, desain UI, dan staging development) memiliki sesi review terarah dengan 2 kali putaran revisi minor yang sudah termasuk di dalam paket. Perubahan ruang lingkup di luar kesepakatan awal akan didiskusikan terlebih dahulu secara transparan.',
  },
  {
    id: 'remote',
    question: 'Apakah melayani klien di luar Sukabumi?',
    answer:
      'Tentu. Meskipun studio berbasis di Sukabumi, Jawa Barat, sebagian besar proyek kami dikerjakan secara remote untuk klien di berbagai kota di Indonesia. Komunikasi berjalan terstruktur melalui WhatsApp, Google Meet, dan preview berkala di Figma maupun tautan staging.',
  },
  {
    id: 'mulai',
    question: 'Bagaimana cara memulai proyek atau konsultasi awal?',
    answer:
      'Anda dapat memilih paket layanan yang mendekati kebutuhan di halaman Layanan lalu klik "Pesan via WhatsApp", atau langsung menghubungi kami via WhatsApp di 085177881357. Diskusi awal gratis untuk memetakan ruang lingkup dan memastikan paket yang paling tepat.',
  },
];
