export interface ServiceTier {
  id: string;
  name: string;
  price: number;
  duration: string;
  summary: string;
  deliverables: string[];
}

export interface ServiceAddon {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface ServiceItem {
  slug: string;
  index: string;
  name: string;
  shortName: string;
  startingPriceLabel: string;
  homeSummary: string;
  headline: string;
  outcomeDescription: string;
  metaTitle: string;
  metaDescription: string;
  idealFor: string[];
  qualityStandards: string[];
  miniProcess: { step: string; detail: string }[];
  tiers: ServiceTier[];
  addons: ServiceAddon[];
}

export const SERVICES: ServiceItem[] = [
  {
    slug: 'website-produk-digital',
    index: '01',
    name: 'Website & Produk Digital',
    shortName: 'Website & Web App',
    startingPriceLabel: 'Mulai dari Rp1,5 jt',
    homeSummary:
      'Website bisnis, katalog produk, hingga aplikasi web interaktif yang cepat diakses, siap ditemukan di pencarian, dan langsung mendorong konsultasi.',
    headline: 'Website bisnis yang terstruktur, cepat, dan siap konversi',
    outcomeDescription:
      'Dirancang dan dibangun dari nol sesuai kebutuhan bisnis Anda—bukan template generik. Fokus pada kejelasan informasi, performa ringan, struktur SEO rapi, dan alur langsung menuju WhatsApp atau marketplace.',
    metaTitle: 'Layanan Website & Produk Digital — Veyora Creative Studio',
    metaDescription:
      'Jasa pembuatan Landing Page, Website Bisnis, Katalog CMS Stok, hingga aplikasi web interaktif di Sukabumi & remote. Mulai dari Rp1.500.000.',
    idealFor: [
      'Bisnis jasa & perusahaan yang membutuhkan company profile kredibel',
      'UMKM & brand retail yang ingin menampilkan katalog rapi terhubung ke Shopee/WA',
      'Tim bisnis yang butuh fitur interaktif seperti kalkulator estimasi atau CMS stok',
    ],
    qualityStandards: [
      'Desain responsif presisi untuk desktop, tablet, dan mobile',
      'Performa tinggi dengan arsitektur kode modern tanpa bloat',
      'Struktur heading semantik, Open Graph preview WA, dan Basic/Local SEO',
      'Kepemilikan penuh atas domain, kode, dan akses deployment',
    ],
    miniProcess: [
      { step: 'Brief & Struktur', detail: 'Menyelaraskan tujuan halaman, konten utama, dan CTA prioritas.' },
      { step: 'Desain & Preview', detail: 'Menyusun antarmuka visual sebelum masuk ke tahap coding.' },
      { step: 'Build & Deploy', detail: 'Pengembangan responsif, optimasi SEO, pengujian perangkat, dan publikasi.' },
    ],
    tiers: [
      {
        id: 'starter',
        name: 'Starter',
        price: 1500000,
        duration: '5–7 hari',
        summary: 'Landing page atau company profile ringkas untuk langsung tampil profesional.',
        deliverables: [
          '1 halaman Landing Page / Company Profile custom',
          'Responsif Desktop & Mobile',
          'Integrasi tombol konsultasi WhatsApp',
          'Basic SEO & Open Graph preview',
          'Deploy ke Vercel / Cloudflare Pages (tanpa biaya hosting bulanan)',
        ],
      },
      {
        id: 'business',
        name: 'Business',
        price: 2200000,
        duration: '10–14 hari',
        summary: 'Website multi-halaman dengan katalog produk dan pengelolaan stok dasar.',
        deliverables: [
          'Multi-halaman (Homepage, Katalog, Detail Produk, Profil)',
          'CMS Produk & Stok Dasar',
          'Redirect langsung ke Shopee & WhatsApp',
          'Basic & Local SEO (JSON-LD & struktur semantik)',
          'Deploy produksi & panduan pengelolaan konten',
        ],
      },
      {
        id: 'scale',
        name: 'Scale',
        price: 3500000,
        duration: '14–21 hari',
        summary: 'Solusi website kompleks dengan fitur interaktif dan database produksi.',
        deliverables: [
          'Website kompleks dengan sistem multi-varian',
          'Fitur atau kalkulator interaktif custom',
          'Integrasi database produksi & manajemen data',
          'Optimasi performa & Core Web Vitals menyeluruh',
          'Basic & Local SEO lengkap + serah terima dokumentasi',
        ],
      },
    ],
    addons: [
      {
        id: 'multi-varian',
        name: 'Sistem Multi-Varian Produk',
        price: 450000,
        description: 'Pengaturan variasi ukuran, warna, atau spesifikasi produk beserta harganya.',
      },
      {
        id: 'domain-gbp',
        name: 'Setup Domain & Google Business Profile',
        price: 250000,
        description: 'Konfigurasi DNS domain custom dan optimasi profil lokasi bisnis di Google.',
      },
      {
        id: 'copywriting',
        name: 'Copywriting & Penataan Konten',
        price: 350000,
        description: 'Penyusunan ulang teks website agar ringkas, jelas, dan mudah dipahami calon klien.',
      },
      {
        id: 'dashboard-analitik',
        name: 'Dashboard Analitik Dasar',
        price: 750000,
        description: 'Ringkasan metrik kunjungan, klik produk, atau aktivitas operasional inti.',
      },
    ],
  },
  {
    slug: 'ui-ux-design-system',
    index: '02',
    name: 'UI/UX & Design System',
    shortName: 'UI/UX & Sistem',
    startingPriceLabel: 'Mulai dari Rp1 jt',
    homeSummary:
      'Perancangan antarmuka aplikasi web, dashboard, dan sistem komponen Figma yang siap langsung dieksekusi oleh tim developer.',
    headline: 'Desain antarmuka produk digital yang siap dikembangkan developer',
    outcomeDescription:
      'Mengubah alur bisnis yang rumit menjadi layar yang mudah dipahami pengguna dan konsisten secara teknis. Dibangun langsung dengan standar pengalaman desain sistem enterprise.',
    metaTitle: 'Layanan UI/UX & Design System — Veyora Creative Studio',
    metaDescription:
      'Jasa desain UI/UX Web App, Dashboard SaaS, dan Figma Design System oleh Product Designer berpengalaman 4+ tahun. Mulai dari Rp1.000.000.',
    idealFor: [
      'Startup & software house yang membutuhkan desain aplikasi web/SaaS terstruktur',
      'Perusahaan yang sedang membangun ERP, HRIS, atau dashboard operasional internal',
      'Tim produk yang ingin merapikan konsistensi UI dengan Design System di Figma',
    ],
    qualityStandards: [
      'Berbasis kebutuhan bisnis nyata, user flow, dan arsitektur informasi yang jelas',
      'File Figma terorganisir dengan Auto Layout, variabel token, dan naming konsisten',
      'Mencakup state lengkap (default, hover, active, empty, error) agar developer tidak menebak',
      'Handoff rapi siap pakai untuk implementasi frontend modern',
    ],
    miniProcess: [
      { step: 'Alur & Wireframe', detail: 'Memetakan user journey, peran pengguna, dan struktur layar inti.' },
      { step: 'High-Fidelity UI', detail: 'Menyusun antarmuka presisi dengan sistem grid, tipografi, dan komponen.' },
      { step: 'Prototype & Handoff', detail: 'Menyiapkan alur klikable dan spesifikasi komponen untuk developer.' },
    ],
    tiers: [
      {
        id: 'starter',
        name: 'Starter',
        price: 1000000,
        duration: '4–5 hari',
        summary: 'Desain 1 Landing Page matang di Figma siap diserahkan ke developer.',
        deliverables: [
          'Desain 1 Landing Page (Desktop & Mobile) di Figma',
          'Struktur Auto Layout rapi & terukur',
          'Panduan warna, tipografi, dan spasi dasar',
          'File handoff siap pakai untuk developer',
        ],
      },
      {
        id: 'product',
        name: 'Product',
        price: 2500000,
        duration: '10–14 hari',
        summary: 'Perancangan layar utama Web App, Dashboard, atau SaaS beserta alurnya.',
        deliverables: [
          '5–8 screen utama Web App / Dashboard / SaaS',
          'Pemetaan User Flow inti',
          'Prototype interaktif di Figma',
          'Komponen UI dasar (button, input, table, modal)',
          'Developer handoff terstruktur',
        ],
      },
      {
        id: 'system',
        name: 'System',
        price: 4500000,
        duration: '14–21 hari',
        summary: 'Desain aplikasi multi-role kompleks disertai Design System menyeluruh.',
        deliverables: [
          'Desain multi-role kompleks (10+ screen utama)',
          'Design System lengkap di Figma (token, varian, state)',
          'User flow & arsitektur navigasi lintas peran',
          'Dokumentasi komponen & developer handoff penuh',
        ],
      },
    ],
    addons: [
      {
        id: 'tambahan-screen',
        name: 'Tambahan Screen',
        price: 250000,
        description: 'Penambahan 1 layar antarmuka baru beserta state dasarnya di Figma.',
      },
      {
        id: 'prototype-klikable',
        name: 'Interactive Prototype Klikable',
        price: 400000,
        description: 'Simulasi alur interaksi end-to-end untuk kebutuhan presentasi atau uji pengguna.',
      },
      {
        id: 'audit-ux',
        name: 'Audit UX Halaman Eksisting',
        price: 500000,
        description: 'Evaluasi menyeluruh atas usability, hierarki, dan rekomendasi perbaikan konkret.',
      },
    ],
  },
  {
    slug: 'digital-graphic-visual',
    index: '03',
    name: 'Digital Graphic & Visual',
    shortName: 'Brand & Visual',
    startingPriceLabel: 'Mulai dari Rp500 rb',
    homeSummary:
      'Identitas logo, panduan brand, katalog produk PDF/Shopee, hingga aset promosi yang seragam dan mudah dikenali.',
    headline: 'Identitas visual dan aset komunikasi yang konsisten di setiap kanal',
    outcomeDescription:
      'Membantu brand tampil rapi, kredibel, dan seragam mulai dari logo, katalog produk, template media sosial, hingga materi kampanye promosi.',
    metaTitle: 'Layanan Digital Graphic & Visual — Veyora Creative Studio',
    metaDescription:
      'Jasa desain logo, Brand Kit, katalog produk PDF/Shopee, dan aset promosi digital di Sukabumi & remote. Mulai dari Rp500.000.',
    idealFor: [
      'Brand baru yang membutuhkan logo bersih dan panduan identitas dasar',
      'Pelaku usaha retail/UMKM yang ingin merapikan tampilan katalog Shopee & PDF',
      'Bisnis yang sedang menyiapkan peluncuran produk atau kampanye promosi terjadwal',
    ],
    qualityStandards: [
      'Desain presisi berbasis grid, mudah dibaca pada ukuran kecil maupun besar',
      'File master lengkap siap cetak dan siap pakai untuk kanal digital (SVG, PNG, PDF)',
      'Konsistensi palet warna dan tipografi di seluruh aset turunan',
      'Tanpa elemen dekoratif berlebihan yang mengganggu pesan produk',
    ],
    miniProcess: [
      { step: 'Arahan Visual', detail: 'Menyelaraskan karakter brand, referensi, dan daftar kebutuhan aset.' },
      { step: 'Eksplorasi Konsep', detail: 'Menyajikan konsep utama dan menyelaraskan detail visual pilihan.' },
      { step: 'Finalisasi Aset', detail: 'Menyiapkan seluruh format file siap pakai beserta panduan ringkas.' },
    ],
    tiers: [
      {
        id: 'starter',
        name: 'Starter',
        price: 500000,
        duration: '3–4 hari',
        summary: 'Kebutuhan visual inti untuk logo dasar atau katalog produk ringkas.',
        deliverables: [
          'Desain Logo Dasar (2 konsep awal, file SVG/PNG)',
          'Atau Katalog Produk PDF / Shopee (hingga 10 produk)',
          'File siap pakai resolusi tinggi',
          '2 kali revisi minor terarah',
        ],
      },
      {
        id: 'brand-kit',
        name: 'Brand Kit',
        price: 1200000,
        duration: '5–7 hari',
        summary: 'Paket identitas visual menyeluruh agar tampilan brand konsisten sejak hari pertama.',
        deliverables: [
          'Desain Logo final (file master SVG, PNG, PDF)',
          'Panduan Warna & Tipografi ringkas',
          '6 Template Media Sosial siap edit',
          'Desain Kartu Nama siap cetak',
        ],
      },
      {
        id: 'campaign',
        name: 'Campaign',
        price: 1800000,
        duration: '7–10 hari',
        summary: 'Identitas visual lengkap disertai aset kampanye dan video motion promosi.',
        deliverables: [
          'Seluruh isi paket Brand Kit',
          '12 Aset Promosi / Katalog terkoordinasi',
          '1 Video Motion Promosi durasi singkat',
          'File master & format optimal untuk media sosial',
        ],
      },
    ],
    addons: [
      {
        id: 'ekspres',
        name: 'Pengerjaan Ekspres',
        price: 200000,
        description: 'Prioritas antrean studio untuk percepatan jadwal pengerjaan.',
      },
      {
        id: 'banner-marketplace',
        name: 'Banner Website / Marketplace',
        price: 300000,
        description: 'Paket banner hero website atau dekorasi etalase toko Shopee/Tokopedia.',
      },
      {
        id: 'konten-tambahan',
        name: 'Paket 6 Desain Konten Tambahan',
        price: 350000,
        description: 'Tambahan 6 desain feed/story selaras dengan sistem visual brand Anda.',
      },
    ],
  },
];

export function getServiceBySlug(slug?: string): ServiceItem | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
