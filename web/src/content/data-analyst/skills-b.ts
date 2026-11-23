import type { SkillContent } from "../types";

// Supporting, advanced and capstone skills.

export const skillsB: SkillContent[] = [
  {
    slug: "analytical-thinking",
    title: "Analytical Thinking",
    tier: "supporting",
    order: 5,
    pos: { x: 290, y: 190 },
    why: "Tools answer questions, but you have to ask the right question first. This is the skill interviewers test most with case questions.",
    prereqs: ["data-literacy"],
    modules: [
      {
        title: "Cara Berpikir Analyst",
        lessons: [
          {
            slug: "pertanyaan-tepat",
            title: "Mengajukan pertanyaan yang tepat",
            type: "article",
            minutes: 7,
            body: [
              "Permintaan dari atasan sering kabur: 'Tolong cek kenapa penjualan turun.' Tugas pertamamu adalah mengubahnya menjadi pertanyaan yang bisa dijawab dengan data.",
              "Pertanyaan yang baik itu spesifik: turun dibanding kapan? Di semua kota atau sebagian? Untuk semua produk atau sebagian? Diukur dengan omzet atau jumlah pesanan?",
              "Tanyakan juga keputusan apa yang akan diambil dari jawabanmu. Kalau tidak ada keputusan yang berubah, mungkin analisis itu tidak perlu.",
            ],
            check: {
              prompt: "'Penjualan turun' paling baik diperjelas menjadi…",
              options: [
                "Penjualan turun karena ekonomi",
                "Omzet Oktober turun 12% dibanding September, terutama di kota mana dan produk apa?",
                "Kita butuh lebih banyak data",
                "Buat dashboard baru",
              ],
              answer: 1,
              explanation: "Pertanyaan yang spesifik punya ukuran, pembanding, dan arah untuk diselidiki.",
            },
          },
          {
            slug: "memecah-masalah",
            title: "Memecah masalah",
            type: "article",
            minutes: 8,
            body: [
              "Masalah besar dipecah menjadi bagian-bagian kecil. Omzet = jumlah pembeli × rata-rata nilai belanja. Kalau omzet turun, apakah pembelinya berkurang atau belanjanya mengecil?",
              "Pecahan ini disebut issue tree atau metric tree. Setiap cabang bisa dicek dengan data, dan cabang yang tidak berubah bisa dicoret.",
              "Pastikan pecahannya tidak tumpang tindih dan tidak ada yang terlewat (prinsip MECE: mutually exclusive, collectively exhaustive).",
            ],
            check: {
              prompt: "Omzet turun, jumlah pembeli tetap. Cabang mana yang harus diselidiki berikutnya?",
              options: ["Jumlah pembeli", "Rata-rata nilai belanja per pembeli", "Jumlah karyawan", "Warna logo"],
              answer: 1,
              explanation: "Omzet = pembeli × nilai belanja. Kalau pembeli tetap, nilai belanja yang berubah.",
            },
          },
          {
            slug: "hipotesis-bias",
            title: "Hipotesis dan bias",
            type: "article",
            minutes: 8,
            body: [
              "Hipotesis adalah dugaan yang bisa diuji: 'Penjualan turun karena promo bulan lalu sudah berakhir.' Tulis hipotesis sebelum melihat data, lalu cari data yang bisa membantahnya.",
              "Confirmation bias adalah kecenderungan hanya mencari data yang mendukung dugaan kita. Lawan dengan sengaja mencari bukti yang berlawanan.",
              "Survivorship bias terjadi saat kita hanya melihat yang 'bertahan', misalnya hanya menganalisis pelanggan aktif dan melupakan yang sudah berhenti.",
            ],
            check: {
              prompt: "Menganalisis kepuasan hanya dari pelanggan yang masih aktif berisiko terkena…",
              options: ["Survivorship bias", "Rata-rata", "Normalisasi", "Pivot"],
              answer: 0,
              explanation: "Pelanggan yang tidak puas mungkin sudah pergi dan tidak terhitung.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Case Study: Falling Sales",
      type: "case_study",
      difficulty: 2,
      minutes: 25,
      questions: [
        {
          prompt: "Kafe kamu: omzet turun 20% bulan ini. Langkah pertama terbaik?",
          options: [
            "Langsung menurunkan harga",
            "Memecah omzet menjadi jumlah transaksi × rata-rata nilai transaksi dan cek mana yang turun",
            "Membuat promo",
            "Mengganti menu",
          ],
          answer: 1,
          explanation: "Pecah masalah dulu sebelum mengambil tindakan.",
        },
        {
          prompt: "Jumlah transaksi turun hanya di cabang dekat kampus. Hipotesis paling masuk akal untuk diuji?",
          options: ["Cuaca nasional", "Libur semester kampus", "Harga kopi dunia", "Logo berubah"],
          answer: 1,
          explanation: "Penurunan yang terlokalisasi di dekat kampus mengarah ke faktor kampus.",
        },
        {
          prompt: "Kamu yakin penurunan karena libur. Cara melawan confirmation bias:",
          options: [
            "Cari data libur saja",
            "Cek apakah tahun lalu pola yang sama terjadi saat libur, dan cek cabang lain yang tidak dekat kampus",
            "Tanya teman",
            "Abaikan data lain",
          ],
          answer: 1,
          explanation: "Uji dugaan dengan pembanding yang bisa membantahnya.",
        },
        {
          prompt: "Manajer minta 'semua data penjualan dianalisis'. Respons terbaik:",
          options: [
            "Langsung mengerjakan semuanya",
            "Bertanya keputusan apa yang ingin diambil, lalu fokus pada data yang relevan",
            "Menolak",
            "Membuat 20 grafik",
          ],
          answer: 1,
          explanation: "Analisis yang baik dimulai dari keputusan yang ingin didukung.",
        },
        {
          prompt: "Pecahan 'Penjualan = online + offline + reseller' memenuhi MECE jika…",
          options: [
            "Ada penjualan yang terhitung dua kali",
            "Setiap penjualan masuk tepat satu kategori dan tidak ada yang terlewat",
            "Kategorinya ada lima",
            "Hanya online yang dihitung",
          ],
          answer: 1,
          explanation: "MECE = tidak tumpang tindih dan lengkap.",
        },
      ],
    },
  },
  {
    slug: "data-cleaning",
    title: "Data Cleaning",
    tier: "supporting",
    order: 6,
    pos: { x: 460, y: 60 },
    why: "Real data is messy. Analysts often spend more time cleaning data than analyzing it, and dirty data produces confident wrong answers.",
    prereqs: ["sql-fundamentals"],
    modules: [
      {
        title: "Membersihkan Data",
        lessons: [
          {
            slug: "nilai-kosong",
            title: "Nilai kosong",
            type: "article",
            minutes: 8,
            body: [
              "Nilai kosong (NULL atau sel kosong) muncul karena data tidak diisi, hilang saat dipindah, atau memang tidak berlaku.",
              "Pilihan menanganinya: hapus barisnya, isi dengan nilai lain (misalnya median), atau biarkan dan tandai. Pilihan tergantung seberapa banyak yang kosong dan kenapa kosong.",
              "Jangan diam-diam mengisi nilai kosong. Catat apa yang kamu lakukan agar orang lain bisa menilai pengaruhnya.",
            ],
            check: {
              prompt: "2% baris kolom umur kosong secara acak. Pilihan yang wajar:",
              options: [
                "Isi semuanya dengan 0",
                "Hapus baris tersebut atau isi dengan median, dan catat keputusannya",
                "Hapus seluruh kolom",
                "Abaikan tanpa catatan",
              ],
              answer: 1,
              explanation: "Sedikit dan acak → hapus atau isi median, asal didokumentasikan. Nol akan menurunkan rata-rata secara salah.",
            },
          },
          {
            slug: "duplikat-format",
            title: "Duplikat dan format",
            type: "exercise",
            minutes: 9,
            body: [
              "Duplikat membuat angka terlihat lebih besar dari kenyataan. Cari baris yang identik atau kunci (misalnya id_pesanan) yang muncul lebih dari sekali.",
              "Format yang tidak konsisten: 'Jakarta', 'jakarta', 'DKI Jakarta', ' Jakarta ' dianggap empat kota berbeda. Seragamkan dengan TRIM, LOWER, dan aturan penamaan.",
              "Tanggal juga sering bermasalah: 03/04/2025 bisa berarti 3 April atau 4 Maret. Pastikan formatnya sebelum dianalisis.",
            ],
            code: "SELECT id_pesanan, COUNT(*)\nFROM pesanan\nGROUP BY id_pesanan\nHAVING COUNT(*) > 1;",
            check: {
              prompt: "Query di atas berguna untuk…",
              options: ["Menghapus tabel", "Menemukan id_pesanan yang duplikat", "Menghitung omzet", "Mengurutkan data"],
              answer: 1,
              explanation: "Kelompokkan per id, lalu tampilkan yang muncul lebih dari sekali.",
            },
          },
          {
            slug: "outlier",
            title: "Outlier",
            type: "article",
            minutes: 7,
            body: [
              "Outlier adalah nilai yang jauh berbeda dari yang lain, misalnya transaksi Rp 950.000.000 di toko kopi.",
              "Outlier bisa salah input (kelebihan nol) atau memang nyata (pesanan korporat besar). Selidiki dulu, jangan langsung dihapus.",
              "Kalau nyata, pertimbangkan melaporkan median atau menganalisis outlier secara terpisah.",
            ],
            check: {
              prompt: "Menemukan transaksi yang sangat besar, langkah pertama:",
              options: ["Langsung hapus", "Selidiki apakah salah input atau memang nyata", "Abaikan", "Bagi dua"],
              answer: 1,
              explanation: "Outlier bisa jadi data penting; cek dulu penyebabnya.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Messy Dataset Challenge",
      type: "practical",
      difficulty: 2,
      minutes: 30,
      questions: [
        {
          prompt: "Kolom kota berisi 'Bandung', 'bandung ', 'BANDUNG'. Perbaikan terbaik:",
          options: ["Biarkan", "Seragamkan dengan TRIM dan LOWER/UPPER", "Hapus kolom", "Ganti semua jadi 'Jakarta'"],
          answer: 1,
          explanation: "Seragamkan huruf dan spasi agar dihitung sebagai satu kota.",
        },
        {
          prompt: "Omzet dari data mentah 20% lebih tinggi dari laporan keuangan. Cek pertama:",
          options: ["Duplikat transaksi", "Warna grafik", "Nama kolom", "Urutan baris"],
          answer: 0,
          explanation: "Duplikat adalah penyebab paling umum angka yang terlalu besar.",
        },
        {
          prompt: "Kolom pendapatan pelanggan kosong 60%. Pendekatan paling jujur:",
          options: [
            "Isi semuanya dengan rata-rata",
            "Jangan pakai kolom ini untuk kesimpulan utama, laporkan keterbatasannya",
            "Isi dengan 0",
            "Hapus 60% baris",
          ],
          answer: 1,
          explanation: "Terlalu banyak yang kosong; mengisi akan mengarang data.",
        },
        {
          prompt: "Nilai umur pelanggan '230'. Kemungkinan terbesar:",
          options: ["Pelanggan sangat tua", "Kesalahan input yang perlu ditandai/diperbaiki", "Normal", "Dalam bulan"],
          answer: 1,
          explanation: "Nilai yang mustahil adalah kesalahan input.",
        },
        {
          prompt: "Kenapa perlu mencatat setiap langkah pembersihan data?",
          options: [
            "Supaya dokumen panjang",
            "Agar hasil bisa diulang dan orang lain bisa menilai pengaruh keputusanmu",
            "Wajib hukum",
            "Tidak perlu",
          ],
          answer: 1,
          explanation: "Dokumentasi membuat analisis bisa diulang dan diperiksa.",
        },
      ],
    },
  },
  {
    slug: "data-visualization",
    title: "Data Visualization",
    tier: "supporting",
    order: 7,
    pos: { x: 290, y: 340 },
    why: "Most people won't read your table. A clear chart is how your analysis gets understood and acted on.",
    prereqs: ["statistics-basics"],
    modules: [
      {
        title: "Visualisasi yang Jelas",
        lessons: [
          {
            slug: "memilih-grafik",
            title: "Memilih jenis grafik",
            type: "article",
            minutes: 8,
            body: [
              "Pilih grafik berdasarkan pertanyaan. Perubahan dari waktu ke waktu → line chart. Membandingkan kategori → bar chart. Hubungan dua angka → scatter plot. Bagian dari keseluruhan (sedikit kategori) → stacked bar; pie chart hanya kalau kategorinya 2–3.",
              "Urutkan bar dari terbesar ke terkecil, kecuali kategorinya punya urutan alami (misalnya bulan).",
              "Satu grafik, satu pesan. Kalau butuh dua pesan, buat dua grafik.",
            ],
            check: {
              prompt: "Untuk menunjukkan tren omzet 12 bulan, pakai…",
              options: ["Pie chart", "Line chart", "Scatter plot", "Tabel saja"],
              answer: 1,
              explanation: "Perubahan dari waktu ke waktu paling jelas dengan line chart.",
            },
          },
          {
            slug: "grafik-menyesatkan",
            title: "Grafik yang menyesatkan",
            type: "article",
            minutes: 7,
            body: [
              "Sumbu Y bar chart yang tidak dimulai dari nol membuat perbedaan kecil terlihat besar. Bar 98 dan 100 bisa terlihat dua kali lipat.",
              "Efek 3D, warna terlalu banyak, dan dua sumbu Y yang berbeda skala sering membuat pembaca salah paham.",
              "Pertanyaan pengecekan: apakah pembaca yang terburu-buru akan menangkap kesimpulan yang benar?",
            ],
            check: {
              prompt: "Bar chart dengan sumbu Y mulai dari 95 berisiko…",
              options: ["Lebih akurat", "Membesar-besarkan perbedaan kecil", "Tidak ada masalah", "Lebih berwarna"],
              answer: 1,
              explanation: "Panjang bar harus sebanding dengan nilainya; itu butuh sumbu dari nol.",
            },
          },
          {
            slug: "bercerita-data",
            title: "Bercerita dengan data",
            type: "article",
            minutes: 7,
            body: [
              "Judul grafik sebaiknya berupa kesimpulan, bukan deskripsi. Bukan 'Omzet per bulan', tetapi 'Omzet naik 30% setelah promo Juli'.",
              "Sorot bagian penting dengan warna, dan buat sisanya abu-abu. Mata pembaca akan langsung ke bagian yang kamu mau.",
              "Urutan cerita: konteks → temuan → implikasi → rekomendasi.",
            ],
            check: {
              prompt: "Judul grafik yang paling baik:",
              options: ["Grafik 1", "Data penjualan", "Penjualan Bandung turun 15% sejak toko kedua dibuka", "Bar chart kota"],
              answer: 2,
              explanation: "Judul yang menyatakan kesimpulan langsung menyampaikan pesan.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Chart Critique Challenge",
      type: "practical",
      difficulty: 2,
      minutes: 20,
      questions: [
        {
          prompt: "Membandingkan omzet 8 cabang. Grafik terbaik:",
          options: ["Pie chart 8 irisan", "Bar chart diurutkan dari terbesar", "Line chart", "Grafik 3D"],
          answer: 1,
          explanation: "Bar chart terurut memudahkan perbandingan kategori.",
        },
        {
          prompt: "Melihat apakah biaya iklan berhubungan dengan jumlah pendaftar per minggu:",
          options: ["Scatter plot", "Pie chart", "Tabel", "Donut chart"],
          answer: 0,
          explanation: "Hubungan dua variabel numerik → scatter plot.",
        },
        {
          prompt: "Rekan membuat bar chart dengan sumbu Y 90–100. Saran kamu:",
          options: ["Bagus", "Mulai sumbu Y dari 0 agar perbandingan jujur", "Tambah efek 3D", "Ganti ke pie"],
          answer: 1,
          explanation: "Bar butuh baseline nol.",
        },
        {
          prompt: "Grafik punya 12 warna berbeda dan pembaca bingung. Perbaikan:",
          options: [
            "Tambah legenda lebih besar",
            "Abu-abukan yang tidak penting, sorot 1–2 kategori utama",
            "Tambah warna",
            "Hapus judul",
          ],
          answer: 1,
          explanation: "Sorot yang penting; kurangi gangguan.",
        },
        {
          prompt: "Urutan cerita presentasi yang baik:",
          options: [
            "Rekomendasi → data mentah → konteks",
            "Konteks → temuan → implikasi → rekomendasi",
            "Grafik sebanyak mungkin",
            "Temuan saja",
          ],
          answer: 1,
          explanation: "Pembaca perlu konteks sebelum temuan masuk akal.",
        },
      ],
    },
  },
  {
    slug: "advanced-sql",
    title: "Advanced SQL",
    tier: "advanced",
    order: 8,
    pos: { x: 630, y: 60 },
    why: "Real business questions (retention, running totals, rankings) need more than SELECT and GROUP BY. This is where junior and mid-level analysts separate.",
    prereqs: ["data-cleaning"],
    modules: [
      {
        title: "SQL Lanjutan",
        lessons: [
          {
            slug: "subquery",
            title: "Subquery",
            type: "exercise",
            minutes: 10,
            body: [
              "Subquery adalah query di dalam query. Berguna saat syaratmu bergantung pada hasil perhitungan lain.",
              "Contoh: pesanan yang totalnya di atas rata-rata semua pesanan.",
            ],
            code: "SELECT id_pesanan, total\nFROM pesanan\nWHERE total > (SELECT AVG(total) FROM pesanan);",
            check: {
              prompt: "Subquery di contoh menghitung…",
              options: ["Jumlah pesanan", "Rata-rata total semua pesanan", "Pesanan terbesar", "Nama pelanggan"],
              answer: 1,
              explanation: "(SELECT AVG(total) FROM pesanan) menghasilkan satu angka: rata-rata.",
            },
          },
          {
            slug: "cte",
            title: "CTE (WITH)",
            type: "exercise",
            minutes: 10,
            body: [
              "CTE (Common Table Expression) memberi nama pada hasil query sementara dengan WITH. Query panjang jadi lebih mudah dibaca, langkah demi langkah.",
              "Tulis setiap langkah sebagai CTE, lalu query akhir memakai CTE tersebut.",
            ],
            code: "WITH omzet_kota AS (\n  SELECT kota, SUM(total) AS omzet\n  FROM pesanan\n  GROUP BY kota\n)\nSELECT * FROM omzet_kota WHERE omzet > 10000000;",
            check: {
              prompt: "Keuntungan utama CTE adalah…",
              options: ["Lebih cepat selalu", "Query lebih mudah dibaca dan dipecah per langkah", "Menghapus data", "Wajib di semua query"],
              answer: 1,
              explanation: "CTE terutama untuk keterbacaan.",
            },
          },
          {
            slug: "window-function",
            title: "Window function",
            type: "exercise",
            minutes: 12,
            body: [
              "Window function menghitung nilai per baris dengan melihat baris lain, tanpa menggabungkan baris seperti GROUP BY.",
              "Contoh umum: ranking (ROW_NUMBER, RANK), total berjalan (SUM … OVER ORDER BY), dan perbandingan dengan baris sebelumnya (LAG).",
            ],
            code: "SELECT kota, bulan, omzet,\n  SUM(omzet) OVER (PARTITION BY kota ORDER BY bulan) AS omzet_kumulatif\nFROM omzet_bulanan;",
            check: {
              prompt: "Perbedaan window function dan GROUP BY:",
              options: [
                "Tidak ada",
                "Window function tetap mempertahankan setiap baris",
                "GROUP BY lebih baru",
                "Window function tidak bisa menghitung",
              ],
              answer: 1,
              explanation: "GROUP BY meringkas menjadi satu baris per kelompok; window function tidak.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Advanced SQL Challenge",
      type: "practical",
      difficulty: 3,
      minutes: 35,
      questions: [
        {
          prompt: "Peringkat produk per kategori berdasarkan omzet:",
          options: [
            "RANK() OVER (PARTITION BY kategori ORDER BY omzet DESC)",
            "GROUP BY kategori LIMIT 1",
            "ORDER BY omzet",
            "COUNT(*) OVER ()",
          ],
          answer: 0,
          explanation: "PARTITION BY untuk per kategori, ORDER BY omzet untuk urutan ranking.",
        },
        {
          prompt: "Membandingkan omzet bulan ini dengan bulan sebelumnya di baris yang sama:",
          options: ["LAG(omzet) OVER (ORDER BY bulan)", "MAX(omzet)", "SUM(omzet)", "DISTINCT omzet"],
          answer: 0,
          explanation: "LAG mengambil nilai baris sebelumnya.",
        },
        {
          prompt: "Pelanggan dengan total belanja di atas rata-rata total belanja semua pelanggan. Pendekatan paling jelas:",
          options: [
            "CTE yang menghitung total per pelanggan, lalu bandingkan dengan AVG dari CTE tersebut",
            "WHERE total > AVG(total)",
            "ORDER BY total LIMIT 10",
            "GROUP BY tanpa agregat",
          ],
          answer: 0,
          explanation: "Agregat tidak bisa dipakai langsung di WHERE; pecah dengan CTE.",
        },
        {
          prompt: "SUM(omzet) OVER (ORDER BY tanggal) menghasilkan…",
          options: ["Total semua omzet di satu baris", "Total berjalan (kumulatif) per tanggal", "Rata-rata", "Error"],
          answer: 1,
          explanation: "Window dengan ORDER BY → kumulatif.",
        },
        {
          prompt: "Pesanan pertama setiap pelanggan:",
          options: [
            "ROW_NUMBER() OVER (PARTITION BY id_pelanggan ORDER BY tanggal) = 1",
            "MIN(id_pesanan)",
            "LIMIT 1",
            "DISTINCT id_pelanggan",
          ],
          answer: 0,
          explanation: "Nomori pesanan per pelanggan berdasarkan tanggal, ambil nomor 1.",
        },
      ],
    },
  },
  {
    slug: "dashboard-development",
    title: "Dashboard Development",
    tier: "advanced",
    order: 9,
    pos: { x: 630, y: 300 },
    why: "Dashboards let a team check key numbers every day without asking you. Building one shows you can turn analysis into a tool.",
    prereqs: ["data-visualization"],
    modules: [
      {
        title: "Membangun Dashboard",
        lessons: [
          {
            slug: "tujuan-dashboard",
            title: "Tujuan dashboard",
            type: "article",
            minutes: 7,
            body: [
              "Dashboard yang baik menjawab pertanyaan yang sama setiap hari atau minggu: apakah kita on track? Di mana masalahnya?",
              "Sebelum membuat, tanya: siapa penggunanya, keputusan apa yang mereka ambil, dan seberapa sering mereka melihatnya.",
              "Dashboard bukan tempat semua grafik. Kalau semuanya penting, tidak ada yang penting.",
            ],
            check: {
              prompt: "Pertanyaan pertama sebelum membuat dashboard:",
              options: ["Warna apa yang dipakai?", "Siapa penggunanya dan keputusan apa yang mereka ambil?", "Berapa grafik maksimal?", "Tool apa paling keren?"],
              answer: 1,
              explanation: "Pengguna dan keputusan menentukan isi dashboard.",
            },
          },
          {
            slug: "memilih-kpi",
            title: "Memilih KPI",
            type: "article",
            minutes: 8,
            body: [
              "KPI (Key Performance Indicator) adalah angka utama yang menunjukkan kesehatan bisnis: omzet, jumlah pelanggan baru, tingkat retensi.",
              "KPI yang baik bisa ditindaklanjuti, punya target atau pembanding, dan dipahami semua pengguna.",
              "Tampilkan KPI bersama pembandingnya: vs bulan lalu, vs target. Angka tanpa pembanding sulit dimaknai.",
            ],
            check: {
              prompt: "KPI 'Omzet: Rp 120 juta' paling berguna jika ditambah…",
              options: ["Font lebih besar", "Pembanding, misalnya +8% vs bulan lalu dan 95% dari target", "Grafik 3D", "Logo"],
              answer: 1,
              explanation: "Pembanding memberi makna pada angka.",
            },
          },
          {
            slug: "tata-letak",
            title: "Tata letak dashboard",
            type: "exercise",
            minutes: 10,
            body: [
              "Orang membaca dari kiri atas. Letakkan KPI terpenting di atas, tren di tengah, detail di bawah.",
              "Gunakan filter (tanggal, kota) agar satu dashboard bisa menjawab banyak variasi pertanyaan.",
              "Latihan: buka Looker Studio (gratis), hubungkan ke Google Sheets contoh, dan buat 3 KPI + 1 line chart + 1 tabel.",
            ],
            check: {
              prompt: "Bagian paling atas dashboard sebaiknya berisi…",
              options: ["Tabel detail", "KPI utama", "Catatan kaki", "Logo besar"],
              answer: 1,
              explanation: "Informasi terpenting di tempat yang dilihat pertama.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Build a Sales Dashboard",
      type: "project",
      difficulty: 3,
      minutes: 180,
      questions: [],
    },
  },
  {
    slug: "business-reporting",
    title: "Business Reporting",
    tier: "advanced",
    order: 10,
    pos: { x: 630, y: 450 },
    why: "Analysis only matters if someone acts on it. A clear report turns your numbers into a decision.",
    prereqs: ["dashboard-development"],
    modules: [
      {
        title: "Laporan yang Menggerakkan",
        lessons: [
          {
            slug: "mengenal-audiens",
            title: "Mengenal audiens",
            type: "article",
            minutes: 6,
            body: [
              "Direktur butuh kesimpulan dan rekomendasi dalam satu menit. Tim operasional butuh detail per cabang. Laporan yang sama tidak cocok untuk keduanya.",
              "Tulis untuk pembaca yang paling sibuk: kesimpulan di awal, detail di lampiran.",
            ],
            check: {
              prompt: "Untuk direktur, laporan sebaiknya dimulai dengan…",
              options: ["Metodologi", "Kesimpulan dan rekomendasi", "Data mentah", "Daftar isi panjang"],
              answer: 1,
              explanation: "Pembaca senior butuh jawaban dulu.",
            },
          },
          {
            slug: "menulis-insight",
            title: "Menulis insight",
            type: "article",
            minutes: 8,
            body: [
              "Insight bukan sekadar angka. 'Omzet Rp 120 juta' adalah fakta. 'Omzet naik 8%, didorong pelanggan baru dari promo kampus' adalah insight: ada perubahan, penyebab, dan konteks.",
              "Format sederhana: apa yang terjadi → kenapa → apa artinya.",
            ],
            check: {
              prompt: "Mana yang merupakan insight?",
              options: [
                "Ada 1.200 transaksi",
                "Transaksi naik 15% di akhir pekan karena promo, sehingga stok perlu ditambah Jumat",
                "Data diambil dari kasir",
                "Grafik berwarna biru",
              ],
              answer: 1,
              explanation: "Insight menghubungkan fakta, penyebab, dan implikasi.",
            },
          },
          {
            slug: "rekomendasi",
            title: "Rekomendasi yang bisa ditindaklanjuti",
            type: "article",
            minutes: 7,
            body: [
              "Rekomendasi yang baik spesifik: siapa melakukan apa, kapan, dan bagaimana mengukurnya.",
              "Sebutkan juga risiko dan asumsi. Pembaca lebih percaya analyst yang jujur soal batasan datanya.",
            ],
            check: {
              prompt: "Rekomendasi paling bisa ditindaklanjuti:",
              options: [
                "Tingkatkan penjualan",
                "Tim marketing menjalankan promo kampus 2 minggu di Februari, target +10% transaksi, dievaluasi lewat dashboard mingguan",
                "Kita harus lebih baik",
                "Perlu analisis lagi",
              ],
              answer: 1,
              explanation: "Spesifik: siapa, apa, kapan, ukuran keberhasilan.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Write a One-Page Report",
      type: "project",
      difficulty: 3,
      minutes: 120,
      questions: [],
    },
  },
  {
    slug: "real-world-project",
    title: "Real-World Data Analysis",
    tier: "capstone",
    order: 11,
    pos: { x: 820, y: 260 },
    why: "One complete project from question to recommendation is the strongest evidence you can show an employer.",
    prereqs: ["advanced-sql", "business-reporting", "analytical-thinking"],
    modules: [
      {
        title: "Proyek Akhir",
        lessons: [
          {
            slug: "memilih-dataset",
            title: "Memilih dataset publik",
            type: "article",
            minutes: 8,
            body: [
              "Sumber dataset publik: Kaggle, data.go.id, BPS, dan Google Dataset Search. Pilih topik yang kamu pedulikan, karena kamu akan menghabiskan berminggu-minggu dengannya.",
              "Dataset yang baik untuk portofolio cukup besar (ribuan baris), sedikit berantakan (agar kamu bisa menunjukkan data cleaning), dan memungkinkan pertanyaan bisnis yang jelas.",
            ],
            check: {
              prompt: "Dataset portofolio yang baik adalah…",
              options: ["Sangat kecil dan sempurna", "Cukup besar, sedikit berantakan, dengan pertanyaan bisnis jelas", "Rahasia perusahaan", "Tanpa kolom tanggal"],
              answer: 1,
              explanation: "Kamu ingin menunjukkan seluruh proses, termasuk cleaning.",
            },
          },
          {
            slug: "rencana-proyek",
            title: "Rencana proyek",
            type: "article",
            minutes: 8,
            body: [
              "Tulis rencana satu halaman: pertanyaan utama, hipotesis, data yang dipakai, langkah analisis, dan hasil akhir yang diharapkan.",
              "Batasi ruang lingkup. Proyek yang selesai dengan satu pertanyaan yang tajam lebih kuat daripada proyek besar yang tidak selesai.",
            ],
            check: {
              prompt: "Proyek portofolio paling kuat adalah…",
              options: ["Yang paling besar", "Yang selesai dengan pertanyaan tajam dan rekomendasi jelas", "Yang paling banyak grafik", "Yang memakai semua tool"],
              answer: 1,
              explanation: "Selesai dan tajam mengalahkan besar tapi setengah jadi.",
            },
          },
          {
            slug: "laporan-akhir",
            title: "Menulis laporan akhir",
            type: "article",
            minutes: 9,
            body: [
              "Struktur laporan: ringkasan (3 kalimat), pertanyaan, data dan pembersihannya, analisis, temuan, rekomendasi, keterbatasan.",
              "Publikasikan di GitHub atau Notion beserta query/notebook-nya, lalu kirim tautannya sebagai evidence di Journee.",
            ],
            check: {
              prompt: "Bagian yang sering dilupakan tetapi penting di laporan:",
              options: ["Keterbatasan data dan analisis", "Ucapan terima kasih", "Daftar warna", "Biodata"],
              answer: 0,
              explanation: "Menyebutkan keterbatasan menunjukkan kematangan analyst.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Capstone Project Submission",
      type: "project",
      difficulty: 3,
      minutes: 1200,
      questions: [],
    },
  },
];
