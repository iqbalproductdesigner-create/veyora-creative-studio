export interface WorkApproachStep {
  title: string;
  detail: string;
}

export interface WorkDesignDecision {
  id: string;
  tag: string;
  title: string;
  rationale: string;
  outcome: string;
  image?: string;
}

export interface WorkCaseStudy {
  overview: string;
  industry: string;
  deliverables: string[];
  approachIntro: string;
  approachSteps: WorkApproachStep[];
  impact: string;
  keyLearning: string;
  designDecisions: WorkDesignDecision[];
}

export interface WorkItem {
  id: string;
  index: string;
  title: string;
  category: string;
  role: string;
  year: string;
  summary: string;
  problem: string;
  solution: string;
  highlights: string[];
  liveUrl?: string;
  availabilityLabel?: string;
  previewImage?: string;
  previewType: 'screenshot' | 'coded-cms';
  relatedServices: string[];
  caseStudy: WorkCaseStudy;
}

export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'bismika-interior',
    index: '01',
    title: 'Bismika Interior',
    category: 'Website Bisnis · Desain Interior',
    role: 'UI/UX & Web Development',
    year: '2025',
    summary:
      'Website Modern Classic Minimalist dengan hotspot material interaktif, struktur RAB transparan, dan slider Before/After untuk mempercepat konsultasi klien interior.',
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
    caseStudy: {
      overview:
        'Bismika Interior adalah studio desain & kontraktor interior custom yang membutuhkan website kredibel agar calon klien memahami kualitas material, proses pengerjaan, serta gambaran struktur RAB sebelum menghubungi tim.',
      industry: 'Desain & Kontraktor Interior',
      deliverables: [
        'Arsitektur Informasi',
        'UI/UX Design',
        'Hotspot Material Interaktif',
        'Frontend Development',
      ],
      approachIntro:
        'Alih-alih hanya membuat galeri foto pasif, pendekatan difokuskan pada menjawab keraguan terbesar calon klien jasa interior: bahan apa yang dipakai, bagaimana hasil nyatanya, dan seperti apa transparansi biayanya.',
      approachSteps: [
        {
          title: 'Pemetaan Keraguan Calon Klien',
          detail:
            'Mengidentifikasi pertanyaan berulang di WhatsApp klien—terutama soal spesifikasi HPL/multipleks, kisaran RAB, dan pembuktian hasil proyek sebelumnya.',
        },
        {
          title: 'Penataan Alur Edukasi Visual',
          detail:
            'Menyusun urutan halaman dari pembuktian estetika (Hero & Before/After), transparansi material (Hotspot), hingga struktur biaya (RAB) sebelum tombol konsultasi.',
        },
        {
          title: 'Prototyping Interaksi Ringan',
          detail:
            'Merancang interaksi hotspot dan slider perbandingan yang tetap nyaman dipakai di layar mobile tanpa membebani performa halaman.',
        },
        {
          title: 'Build Responsif & Optimasi Konversi',
          detail:
            'Mengimplementasikan tampilan bersih bernuansa Modern Classic Minimalist dengan CTA WhatsApp kontekstual di titik pengambilan keputusan.',
        },
      ],
      impact:
        'Calon klien datang ke sesi konsultasi WhatsApp dengan pemahaman spesifikasi dan ekspektasi anggaran yang jauh lebih matang, mengurangi waktu tanya-jawab dasar bagi tim Bismika.',
      keyLearning:
        'Pada bisnis jasa bernilai tinggi seperti interior custom, transparansi material dan struktur biaya jauh lebih efektif membangun kepercayaan daripada klaim pemasaran yang panjang.',
      designDecisions: [
        {
          id: 'hotspot-material',
          tag: 'Interaksi & Edukasi',
          title: 'Hotspot Material Langsung di Atas Foto Ruangan',
          rationale:
            'Daftar spesifikasi material dalam teks panjang jarang dibaca calon klien karena sulit membayangkan penerapannya di ruang nyata.',
          outcome:
            'Pengunjung dapat mengklik titik pada foto ruangan untuk langsung melihat jenis material, finishing, dan fungsinya secara kontekstual.',
        },
        {
          id: 'rab-transparan',
          tag: 'Kepercayaan & Konversi',
          title: 'Struktur RAB Transparan Berbasis Komponen',
          rationale:
            'Banyak calon klien menunda menghubungi kontraktor karena khawatir biaya tidak terduga atau terlalu tinggi.',
          outcome:
            'Penyajian rincian komponen pekerjaan membantu klien memahami pos biaya sejak awal dan merasa lebih aman memulai diskusi.',
        },
        {
          id: 'before-after-slider',
          tag: 'Pembuktian Visual',
          title: 'Slider Perbandingan Before / After Interaktif',
          rationale:
            'Foto hasil akhir saja tidak selalu menunjukkan kompleksitas transformasi ruang yang dikerjakan kontraktor.',
          outcome:
            'Slider perbandingan langsung memperlihatkan kualitas eksekusi lapangan secara objektif hanya dengan satu gerakan geser.',
        },
        {
          id: 'modern-classic-palette',
          tag: 'Arah Visual',
          title: 'Arah Visual Modern Classic Minimalist yang Tenang',
          rationale:
            'Tampilan antarmuka tidak boleh bersaing dengan foto interior; website harus berperan sebagai bingkai yang mengangkat kualitas ruang.',
          outcome:
            'Penggunaan ruang kosong lega, tipografi editorial kontras, dan aksen hangat menonjolkan karakter presisi dan ketahanan karya Bismika.',
        },
      ],
    },
  },
  {
    id: 'ap-project',
    index: '02',
    title: 'AP Project',
    category: 'Website Layanan · Wedding & Event',
    role: 'UI/UX & Web Development',
    year: '2025',
    summary:
      'Platform Wedding & Event Organizer dengan filter portofolio kategori acara dan kalkulator simulasi budget tamu yang langsung terhubung ke ringkasan WhatsApp.',
    problem:
      'Calon pengantin di Sukabumi kesulitan membandingkan skala paket acara berdasarkan jumlah tamu sebelum menghubungi tim Wedding Organizer.',
    solution:
      'Website Wedding & Event Organizer dengan filter portofolio berdasarkan kategori acara serta kalkulator simulasi budget tamu yang langsung terhubung ke ekspor ringkasan WhatsApp.',
    highlights: [
      'Filter Portofolio Acara',
      'Simulasi Budget Tamu',
      'Ekspor Ringkasan WhatsApp',
    ],
    liveUrl: 'https://aprooject.vercel.app/',
    previewImage: '/works/ap-project.png',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital', 'ui-ux-design-system'],
    caseStudy: {
      overview:
        'AP Project adalah Wedding & Event Organizer yang membutuhkan platform layanan modern agar calon pengantin bisa menelusuri referensi acara sesuai kategori sekaligus menyimulasikan estimasi anggaran berdasarkan jumlah tamu secara mandiri.',
      industry: 'Wedding & Event Organizer',
      deliverables: [
        'UX Flow Simulasi',
        'UI/UX Design',
        'Kalkulator Budget Interaktif',
        'Integrasi Ringkasan WhatsApp',
      ],
      approachIntro:
        'Fokus desain diarahkan untuk mengubah proses estimasi paket acara yang biasanya memakan waktu lama lewat chat manual menjadi pengalaman simulasi interaktif yang cepat, jelas, dan langsung bisa dikirim ke admin.',
      approachSteps: [
        {
          title: 'Analisis Pola Pertanyaan Paket',
          detail:
            'Mengelompokkan variabel utama penentu biaya acara: kategori layanan, estimasi jumlah tamu, dan kebutuhan tambahan pendukung.',
        },
        {
          title: 'Perancangan Kalkulator Budget Sederhana',
          detail:
            'Membuat input jumlah tamu dan opsi paket tetap ringkas agar calon pengantin bisa mencoba berbagai skenario tanpa merasa kewalahan.',
        },
        {
          title: 'Kurasi Galeri Berbasis Kategori',
          detail:
            'Menyediakan filter portofolio sehingga pengunjung hanya perlu melihat dokumentasi acara yang relevan dengan jenis acara mereka.',
        },
        {
          title: 'Integrasi Ekspor Pesan WhatsApp',
          detail:
            'Menyusun format pesan WhatsApp otomatis berisi hasil simulasi tamu dan paket pilihan agar tim WO langsung mendapat konteks lengkap.',
        },
      ],
      impact:
        'Mempercepat proses kualifikasi leads karena setiap pesan WhatsApp yang masuk sudah menyertakan gambaran jumlah tamu, kategori acara, dan estimasi paket yang diminati.',
      keyLearning:
        'Menghubungkan fitur simulasi langsung ke kanal komunikasi yang paling akrab bagi pengguna lokal (WhatsApp) secara signifikan menurunkan hambatan konversi.',
      designDecisions: [
        {
          id: 'kalkulator-tamu',
          tag: 'Interaksi & Utilitas',
          title: 'Kalkulator Simulasi Budget Berbasis Jumlah Tamu',
          rationale:
            'Dalam industri pernikahan, jumlah tamu adalah variabel utama yang paling memengaruhi skala paket, namun jarang disajikan secara interaktif.',
          outcome:
            'Calon klien dapat menyesuaikan jumlah tamu secara real-time dan langsung melihat gambaran estimasi biaya yang masuk akal.',
        },
        {
          id: 'ekspor-whatsapp',
          tag: 'Alur Konversi',
          title: 'Ekspor Otomatis Ringkasan Simulasi ke WhatsApp',
          rationale:
            'Meminta pengguna mengetik ulang detail pilihan paket di chat sering membuat mereka berhenti di tengah jalan.',
          outcome:
            'Satu klik tombol langsung menyusun ringkasan rapi di WhatsApp sehingga percakapan dengan tim AP Project langsung fokus ke detail acara.',
        },
        {
          id: 'filter-portofolio',
          tag: 'Arsitektur Informasi',
          title: 'Filter Portofolio Berdasarkan Kategori Acara',
          rationale:
            'Portofolio yang tercampur antara wedding, engagement, dan corporate event menyulitkan pengunjung mencari referensi yang relevan.',
          outcome:
            'Filter kategori membuat eksplorasi galeri lebih cepat dan membantu pengunjung menilai kecocokan gaya visual AP Project.',
        },
        {
          id: 'mobile-first-booking',
          tag: 'Responsivitas',
          title: 'Pengalaman Simulasi Nyaman di Layar Mobile',
          rationale:
            'Mayoritas calon pengantin mengakses website WO melalui tautan Instagram atau WhatsApp dari ponsel.',
          outcome:
            'Kontrol simulasi dan ringkasan angka dirancang dengan target sentuh lega serta angka tabular agar mudah dibaca di layar kecil.',
        },
      ],
    },
  },
  {
    id: 'temuruang',
    index: '03',
    title: 'Temuruang',
    category: 'Web Katalog · Shoppable Gallery',
    role: 'Product Design & Frontend',
    year: '2025',
    summary:
      'Galeri inspirasi penataan ruang shoppable yang menghubungkan setiap elemen furnitur dan dekorasi langsung ke tautan marketplace secara rapi dan cepat.',
    problem:
      'Pengunjung yang menyukai referensi penataan ruang sering kehilangan jejak produk furnitur dan dekorasi yang ingin mereka beli.',
    solution:
      'Galeri inspirasi desain interior shoppable yang menghubungkan setiap elemen ruang langsung ke tautan marketplace secara rapi dan cepat diakses.',
    highlights: [
      'Galeri Interior Shoppable',
      'Direct Link Marketplace',
      'Navigasi Kategori Ringkas',
    ],
    liveUrl: 'https://temuruang-web.vercel.app/',
    previewImage: '/works/temuruang.png',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital', 'digital-graphic-visual'],
    caseStudy: {
      overview:
        'Temuruang adalah web katalog inspirasi penataan ruang yang menjembatani konten visual interior dengan kebutuhan belanja praktis—memungkinkan pengunjung langsung menemukan tautan marketplace dari setiap produk yang tampil di dalam ruangan.',
      industry: 'Interior & Home Living Catalog',
      deliverables: [
        'Struktur Katalog Shoppable',
        'UI/UX Design',
        'Navigasi Kategori Ruang',
        'Frontend Development',
      ],
      approachIntro:
        'Tantangan utama katalog shoppable adalah menjaga tampilan tetap bersih seperti majalah interior tanpa berubah menjadi halaman penuh tautan yang berantakan.',
      approachSteps: [
        {
          title: 'Pemetaan Perjalanan Penemuan Produk',
          detail:
            'Merancang alur 2 langkah sederhana: temukan inspirasi ruang berdasarkan kategori, lalu pilih item furnitur spesifik menuju marketplace.',
        },
        {
          title: 'Hierarki Visual Foto vs Metadata Produk',
          detail:
            'Memastikan foto penataan ruang tetap menjadi fokus utama sementara detail produk dan tautan pembelian tersusun rapi di sekitarnya.',
        },
        {
          title: 'Penyederhanaan Navigasi Kategori',
          detail:
            'Menyusun kategori ruang yang familier agar pengunjung bisa berpindah dari ruang tamu, kamar tidur, hingga sudut kerja tanpa kebingungan.',
        },
        {
          title: 'Optimasi Kecepatan Muat Galeri',
          detail:
            'Mengatur proporsi grid dan pemuatan gambar agar pengalaman menjelajah banyak foto inspirasi tetap ringan di perangkat mobile.',
        },
      ],
      impact:
        'Memangkas langkah pencarian produk dari inspirasi visual hingga halaman belanja, membuat pengalaman eksplorasi interior jauh lebih praktis dan terarah.',
      keyLearning:
        'Kunci desain katalog visual adalah *progressive disclosure*: tampilkan inspirasi bersih terlebih dahulu, lalu buka detail produk & tautan beli tepat saat pengguna tertarik.',
      designDecisions: [
        {
          id: 'shoppable-mapping',
          tag: 'Pengalaman Belanja',
          title: 'Pemetaan Item Furnitur Terhubung Langsung ke Marketplace',
          rationale:
            'Pengguna sering kesulitan mencari nama atau toko produk yang sama setelah melihat foto inspirasi ruang di media sosial.',
          outcome:
            'Setiap elemen kunci di ruang memiliki tautan langsung ke marketplace, menghilangkan gesekan pencarian manual.',
        },
        {
          id: 'clean-gallery-grid',
          tag: 'Hierarki Visual',
          title: 'Grid Galeri Bersih Tanpa Elemen Dekoratif Berlebihan',
          rationale:
            'Terlalu banyak badge, harga mencolok, atau overlay teks di atas foto akan merusak estetika inspirasi interior.',
          outcome:
            'Tampilan tetap terasa seperti kurasi editorial sehingga pengunjung betah menelusuri lebih banyak inspirasi ruang.',
        },
        {
          id: 'ringkas-kategori',
          tag: 'Arsitektur Informasi',
          title: 'Navigasi Kategori Ruang yang Ringkas & Instan',
          rationale:
            'Pengunjung umumnya datang dengan satu ruangan target yang ingin ditata ulang.',
          outcome:
            'Filter kategori yang langsung terlihat mempercepat penyaringan inspirasi tanpa perlu membuka banyak sub-menu.',
        },
        {
          id: 'konsistensi-kartu',
          tag: 'Sistem Komponen',
          title: 'Konsistensi Rasio Kartu & Tipografi Ringan',
          rationale:
            'Foto inspirasi memiliki variasi komposisi warna yang sangat beragam.',
          outcome:
            'Bingkai netral, rasio gambar terukur, dan tipografi monokrom menjaga keseluruhan katalog tetap harmonis.',
        },
      ],
    },
  },
  {
    id: 'katalog-retail-cms',
    index: '04',
    title: 'Katalog Retail & CMS Stok',
    category: 'Web Katalog & Sistem Internal',
    role: 'Product Design & Web App',
    year: '2025',
    summary:
      'Katalog pakaian dan seragam bergaya monokrom dengan redirect Shopee yang terintegrasi dengan CMS stok internal untuk barang masuk, keluar, dan opname.',
    problem:
      'Pengelolaan stok pakaian dan seragam yang terpisah dari katalog publik menyebabkan informasi ketersediaan produk sering terlambat diperbarui.',
    solution:
      'Website katalog pakaian/seragam bergaya monokrom dengan redirect pembelian ke Shopee serta CMS manajemen stok internal (Barang Masuk, Keluar, dan Stock Opname).',
    highlights: [
      'Katalog Monokrom & Shopee',
      'CMS Stok In / Out / Opname',
      'Riwayat Pergerakan Stok',
    ],
    availabilityLabel: 'Demo Tersedia saat Diskusi',
    previewType: 'coded-cms',
    relatedServices: ['website-produk-digital', 'ui-ux-design-system', 'digital-graphic-visual'],
    caseStudy: {
      overview:
        'Sistem terpadu untuk bisnis retail pakaian & seragam yang menggabungkan etalase katalog publik bergaya monokrom (terhubung ke Shopee) dengan CMS manajemen stok internal untuk mencatat Barang Masuk, Barang Keluar, dan Stock Opname.',
      industry: 'Retail Pakaian & Manajemen Stok',
      deliverables: [
        'Katalog Publik Monokrom',
        'CMS Manajemen Stok (In/Out/Opname)',
        'Riwayat Mutasi SKU',
        'Redirect Pembelian Shopee',
      ],
      approachIntro:
        'Mengadaptasi prinsip perancangan aplikasi enterprise (kejelasan tabel, angka tabular, dan pencatatan mutasi yang dapat diaudit) ke dalam sistem internal yang cukup ringan untuk dipakai tim operasional harian.',
      approachSteps: [
        {
          title: 'Audit Alur Pencatatan Stok Harian',
          detail:
            'Memetakan bagaimana admin mencatat barang masuk dari produksi, barang keluar dari penjualan, serta penyesuaian selisih saat stock opname.',
        },
        {
          title: 'Pemisahan Peran Publik vs Admin',
          detail:
            'Merancang etalase publik tetap cepat & bersih bagi pembeli, sementara panel admin berfokus pada kecepatan input mutasi dan keterbacaan stok per SKU.',
        },
        {
          title: 'Desain Tabel & KPI Operasional',
          detail:
            'Menampilkan ringkasan 3 metrik inti (Total SKU, Stok Masuk, Perlu Restok) di atas tabel mutasi dengan angka `tabular-nums` rata kanan.',
        },
        {
          title: 'Integrasi Redirect Marketplace',
          detail:
            'Menghubungkan halaman produk katalog langsung ke tautan Shopee agar transaksi tetap memanfaatkan ekosistem marketplace yang dipercaya pembeli.',
        },
      ],
      impact:
        'Menyatukan sumber data antara pencatatan stok internal dan informasi katalog publik sehingga tim dapat memantau SKU menipis lebih cepat tanpa spreadsheet terpisah.',
      keyLearning:
        'Sistem internal UMKM tidak perlu fitur rumit seperti ERP besar—yang terpenting adalah alur pencatatan mutasi (In / Out / Opname) yang konsisten, cepat diisi, dan mudah ditelusuri riwayatnya.',
      designDecisions: [
        {
          id: 'single-source-stock',
          tag: 'Arsitektur Sistem',
          title: 'Penyatuan Katalog Publik & CMS Stok dalam Satu Platform',
          rationale:
            'Spreadsheet stok yang terpisah dari website membuat status ketersediaan sering tidak sinkron dan memicu pembatalan pesanan.',
          outcome:
            'Perubahan stok di panel admin langsung mencerminkan kondisi aktual produk tanpa kerja ganda.',
        },
        {
          id: 'mutasi-terstruktur',
          tag: 'Alur Operasional',
          title: 'Pemisahan Tegas Mutasi In, Out, dan Stock Opname',
          rationale:
            'Mengedit angka stok secara manual tanpa mencatat jenis pergerakan menyulitkan pelacakan saat terjadi selisih fisik.',
          outcome:
            'Setiap perubahan stok tercatat rapi berdasarkan jenis transaksi sehingga riwayat pergerakan dapat diaudit kapan saja.',
        },
        {
          id: 'tabel-tabular',
          tag: 'Data-Heavy UI',
          title: 'Tabel SKU Ringkas dengan Angka Tabular & Status Restok',
          rationale:
            'Admin perlu memindai puluhan varian ukuran dan warna secara cepat tanpa salah baca baris.',
          outcome:
            'Penggunaan `tabular-nums`, perataan kanan untuk kolom angka, dan indikator *Perlu Restok* mempercepat pengecekan harian.',
        },
        {
          id: 'redirect-shopee',
          tag: 'Strategi Konversi',
          title: 'Katalog Monokrom dengan Redirect Langsung ke Shopee',
          rationale:
            'Membangun payment gateway mandiri menambah friksi kepercayaan bagi pembeli retail baru.',
          outcome:
            'Website berperan sebagai etalase brand yang rapi sementara transaksi tetap aman dan cepat melalui Shopee.',
        },
      ],
    },
  },
];

export function getWorkById(id?: string): WorkItem | undefined {
  return SELECTED_WORKS.find((work) => work.id === id);
}
