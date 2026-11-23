import type { SkillContent } from "../types";

// Foundation skills + SQL Fundamentals. Learning content in Bahasa Indonesia (APP_SPEC D4).

export const skillsA: SkillContent[] = [
  {
    slug: "data-literacy",
    title: "Data Literacy",
    tier: "foundation",
    order: 1,
    pos: { x: 90, y: 100 },
    why: "Every analysis starts with reading data correctly. If you misread what a row or a column means, every chart and number after that is wrong.",
    prereqs: [],
    modules: [
      {
        title: "Memahami Data",
        lessons: [
          {
            slug: "apa-itu-data",
            title: "Apa itu data?",
            type: "article",
            minutes: 6,
            body: [
              "Data adalah catatan tentang sesuatu yang terjadi atau sesuatu yang ada. Setiap kali kamu membeli kopi, aplikasi kasir mencatat waktu, menu, harga, dan cara bayar. Kumpulan catatan itu adalah data.",
              "Seorang data analyst tidak sekadar mengumpulkan data. Tugasnya mengubah data menjadi jawaban: produk mana yang paling laku, jam berapa toko paling ramai, pelanggan mana yang berhenti datang.",
              "Data bisa datang dari banyak sumber: aplikasi, formulir, sensor, survei, atau file spreadsheet yang diisi manual. Sumber yang berbeda punya tingkat ketelitian yang berbeda, jadi kamu selalu perlu tahu dari mana data berasal.",
            ],
            check: {
              prompt: "Mana yang paling tepat menggambarkan tugas seorang data analyst?",
              options: [
                "Menyimpan data sebanyak mungkin",
                "Mengubah data menjadi jawaban untuk sebuah pertanyaan",
                "Membuat aplikasi kasir",
                "Menghapus data yang tidak rapi",
              ],
              answer: 1,
              explanation: "Nilai seorang analyst ada pada jawaban dan keputusan yang dihasilkan dari data, bukan pada banyaknya data.",
            },
          },
          {
            slug: "baris-kolom-record",
            title: "Baris, kolom, dan record",
            type: "article",
            minutes: 7,
            body: [
              "Data biasanya disimpan dalam bentuk tabel. Setiap kolom adalah satu atribut, misalnya tanggal, nama produk, atau harga. Setiap baris adalah satu record: satu kejadian atau satu objek.",
              "Contoh: di tabel penjualan, satu baris berarti satu transaksi. Kalau ada 500 baris, berarti ada 500 transaksi. Di tabel pelanggan, satu baris berarti satu pelanggan.",
              "Pertanyaan pertama setiap kali membuka tabel baru: 'Satu baris di sini mewakili apa?' Jawaban ini disebut grain atau tingkat detail tabel. Banyak kesalahan analisis terjadi karena analyst salah paham soal grain.",
            ],
            check: {
              prompt: "Di tabel transaksi toko, satu baris biasanya mewakili…",
              options: ["Satu kolom harga", "Satu transaksi", "Satu hari penuh", "Satu jenis grafik"],
              answer: 1,
              explanation: "Satu baris = satu record. Di tabel transaksi, record-nya adalah satu transaksi.",
            },
          },
          {
            slug: "tipe-data",
            title: "Tipe data",
            type: "article",
            minutes: 7,
            body: [
              "Setiap kolom punya tipe data. Yang paling umum: angka (harga, jumlah), teks (nama, kota), tanggal/waktu, dan boolean (ya/tidak).",
              "Tipe data menentukan apa yang boleh kamu lakukan. Angka bisa dijumlahkan dan dirata-rata. Teks bisa dikelompokkan dan dihitung. Tanggal bisa diurutkan dan dikelompokkan per bulan.",
              "Hati-hati dengan angka yang sebenarnya label, misalnya kode pos atau nomor pelanggan. Bentuknya angka, tetapi menjumlahkan kode pos tidak ada artinya. Perlakukan sebagai teks.",
            ],
            check: {
              prompt: "Kolom 'kode_pos' sebaiknya diperlakukan sebagai…",
              options: ["Angka yang bisa dijumlahkan", "Teks/label", "Tanggal", "Boolean"],
              answer: 1,
              explanation: "Kode pos berbentuk angka tetapi berfungsi sebagai label, jadi operasi matematika tidak bermakna.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Data Literacy Check",
      type: "mcq",
      difficulty: 1,
      minutes: 15,
      questions: [
        {
          prompt: "Apa yang dimaksud dengan record dalam sebuah dataset?",
          options: [
            "Nama kolom",
            "Satu baris data yang mewakili satu objek atau kejadian",
            "Rumus dalam spreadsheet",
            "Grafik visualisasi",
          ],
          answer: 1,
          explanation: "Record adalah satu baris: satu objek atau satu kejadian.",
        },
        {
          prompt: "Tabel pesanan punya kolom: id_pesanan, tanggal, id_pelanggan, total. Apa grain tabel ini?",
          options: ["Satu pelanggan", "Satu hari", "Satu pesanan", "Satu produk"],
          answer: 2,
          explanation: "id_pesanan unik per baris, jadi satu baris = satu pesanan.",
        },
        {
          prompt: "Operasi mana yang TIDAK bermakna?",
          options: [
            "Rata-rata harga produk",
            "Jumlah transaksi per kota",
            "Total dari kolom nomor telepon",
            "Jumlah pesanan per bulan",
          ],
          answer: 2,
          explanation: "Nomor telepon adalah label, bukan besaran. Menjumlahkannya tidak berarti apa-apa.",
        },
        {
          prompt: "Kolom 'sudah_bayar' berisi Ya/Tidak. Tipe datanya paling tepat…",
          options: ["Teks bebas", "Angka desimal", "Boolean", "Tanggal"],
          answer: 2,
          explanation: "Hanya dua nilai yang mungkin, jadi boolean.",
        },
        {
          prompt: "Kenapa penting tahu sumber data?",
          options: [
            "Supaya file lebih kecil",
            "Karena sumber menentukan seberapa bisa dipercaya dan apa batasan datanya",
            "Supaya bisa memakai grafik lebih banyak",
            "Tidak penting",
          ],
          answer: 1,
          explanation: "Data dari input manual, sensor, atau survei punya tingkat ketelitian dan bias yang berbeda.",
        },
      ],
    },
  },
  {
    slug: "spreadsheet-analysis",
    title: "Spreadsheet Analysis",
    tier: "foundation",
    order: 2,
    pos: { x: 90, y: 460 },
    why: "Spreadsheets are the most common analysis tool in Indonesian companies. Most first analyst tasks happen in Excel or Google Sheets.",
    prereqs: [],
    modules: [
      {
        title: "Spreadsheet untuk Analisis",
        lessons: [
          {
            slug: "formula-dasar",
            title: "Formula dasar",
            type: "article",
            minutes: 8,
            body: [
              "Formula di spreadsheet selalu dimulai dengan tanda =. Formula paling sering dipakai analyst: SUM untuk total, AVERAGE untuk rata-rata, COUNT untuk menghitung baris berisi angka, dan COUNTA untuk menghitung sel yang tidak kosong.",
              "Gunakan referensi sel, bukan angka yang diketik langsung. =SUM(D2:D100) akan otomatis ikut berubah kalau data berubah; angka yang diketik manual tidak.",
              "Tanda $ mengunci referensi. =D2*$H$1 berarti kolom D boleh bergeser saat formula disalin, tetapi H1 tetap.",
            ],
            code: "=SUM(D2:D100)\n=AVERAGE(D2:D100)\n=D2*$H$1",
            check: {
              prompt: "Formula untuk rata-rata kolom D baris 2 sampai 100 adalah…",
              options: ["=SUM(D2:D100)", "=AVERAGE(D2:D100)", "=COUNT(D2:D100)", "=MEAN D2-D100"],
              answer: 1,
              explanation: "AVERAGE menghitung rata-rata.",
            },
          },
          {
            slug: "sumif-countif",
            title: "SUMIF dan COUNTIF",
            type: "exercise",
            minutes: 10,
            body: [
              "SUMIF menjumlahkan nilai yang memenuhi syarat. COUNTIF menghitung berapa sel yang memenuhi syarat.",
              "Contoh: total penjualan untuk kota Bandung: =SUMIF(B:B, \"Bandung\", D:D). Artinya: cari 'Bandung' di kolom B, lalu jumlahkan nilai yang sejajar di kolom D.",
              "Butuh lebih dari satu syarat? Pakai SUMIFS dan COUNTIFS, misalnya penjualan Bandung di bulan Januari.",
            ],
            code: "=SUMIF(B:B, \"Bandung\", D:D)\n=COUNTIF(C:C, \"Kopi Susu\")\n=SUMIFS(D:D, B:B, \"Bandung\", E:E, \"Jan\")",
            check: {
              prompt: "Untuk menghitung berapa kali 'Kopi Susu' muncul di kolom C, pakai…",
              options: ["=SUM(C:C)", "=COUNTIF(C:C, \"Kopi Susu\")", "=SUMIF(C:C)", "=AVERAGE(C:C)"],
              answer: 1,
              explanation: "COUNTIF menghitung sel yang cocok dengan syarat.",
            },
          },
          {
            slug: "pivot-table",
            title: "Pivot table",
            type: "article",
            minutes: 9,
            body: [
              "Pivot table merangkum ribuan baris menjadi tabel ringkas tanpa menulis formula. Kamu memilih baris (misalnya kota), kolom (misalnya bulan), dan nilai (misalnya total penjualan).",
              "Pivot table adalah cara tercepat menjawab pertanyaan 'berapa X per Y'. Penjualan per kota, pesanan per bulan, rata-rata nilai per kelas.",
              "Selalu cek total pivot dengan total data asli. Kalau berbeda, kemungkinan ada baris yang tidak ikut terbaca atau ada filter yang aktif.",
            ],
            check: {
              prompt: "Pivot table paling cocok untuk…",
              options: [
                "Mengetik data baru",
                "Merangkum data menjadi 'nilai per kategori'",
                "Menghapus duplikat",
                "Membuat formula rumit",
              ],
              answer: 1,
              explanation: "Pivot table merangkum, misalnya total penjualan per kota.",
            },
          },
        ],
      },
    ],
    test: {
      title: "Sales Sheet Challenge",
      type: "practical",
      difficulty: 1,
      minutes: 20,
      questions: [
        {
          prompt: "Kolom B = kota, kolom D = total. Formula total penjualan Surabaya adalah…",
          options: [
            "=SUM(D:D)",
            "=SUMIF(B:B, \"Surabaya\", D:D)",
            "=COUNTIF(B:B, \"Surabaya\")",
            "=SUMIF(D:D, \"Surabaya\", B:B)",
          ],
          answer: 1,
          explanation: "Syarat dicari di kolom kota (B), nilai yang dijumlah di kolom total (D).",
        },
        {
          prompt: "Kamu menyalin =D2*H1 ke bawah, tetapi H1 ikut bergeser jadi H2, H3… Perbaikannya?",
          options: ["=D2*H1+0", "=D2*$H$1", "=$D$2*H1", "=D2*H$"],
          answer: 1,
          explanation: "$H$1 mengunci baris dan kolom sehingga tidak bergeser.",
        },
        {
          prompt: "Manajer bertanya 'berapa pesanan per bulan per kota?'. Alat tercepat:",
          options: ["Grafik pie", "Pivot table dengan baris kota, kolom bulan", "Sort A-Z", "Find & Replace"],
          answer: 1,
          explanation: "Pertanyaan 'X per Y per Z' adalah pekerjaan pivot table.",
        },
        {
          prompt: "Total di pivot table 12 juta, total data asli 15 juta. Kemungkinan penyebab?",
          options: [
            "Pivot selalu membulatkan",
            "Ada filter aktif atau rentang data tidak mencakup semua baris",
            "Spreadsheet rusak",
            "Itu normal",
          ],
          answer: 1,
          explanation: "Selisih total hampir selalu karena filter atau rentang data yang terpotong.",
        },
        {
          prompt: "Formula menghitung jumlah pesanan Bandung di bulan Maret (B = kota, E = bulan):",
          options: [
            "=COUNTIFS(B:B, \"Bandung\", E:E, \"Mar\")",
            "=COUNTIF(B:B, \"Bandung\")",
            "=SUMIFS(B:B, E:E)",
            "=COUNT(B:B, E:E)",
          ],
          answer: 0,
          explanation: "Dua syarat → COUNTIFS.",
        },
      ],
    },
  },
  {
    slug: "statistics-basics",
    title: "Statistics Basics",
    tier: "foundation",
    order: 3,
    pos: { x: 90, y: 290 },
    why: "Statistics tells you whether a difference in the numbers is real or just noise. Without it, you will report random changes as trends.",
    prereqs: [],
    modules: [
      {
        title: "Statistik untuk Analyst",
        lessons: [
          {
            slug: "mean-median-modus",
            title: "Mean, median, dan modus",
            type: "article",
            minutes: 7,
            body: [
              "Mean adalah rata-rata: jumlah semua nilai dibagi banyaknya nilai. Median adalah nilai tengah setelah data diurutkan. Modus adalah nilai yang paling sering muncul.",
              "Mean sensitif terhadap nilai ekstrem. Kalau sembilan karyawan bergaji 5 juta dan satu direktur bergaji 100 juta, mean-nya 14,5 juta, padahal hampir semua orang bergaji 5 juta. Median (5 juta) lebih jujur di sini.",
              "Aturan praktis: untuk data yang miring (gaji, harga rumah, nilai transaksi), laporkan median. Untuk data yang simetris, mean dan median akan mirip.",
            ],
            check: {
              prompt: "Data gaji dengan beberapa nilai sangat tinggi paling jujur diringkas dengan…",
              options: ["Mean", "Median", "Nilai maksimum", "Jumlah total"],
              answer: 1,
              explanation: "Median tidak terpengaruh nilai ekstrem.",
            },
          },
          {
            slug: "sebaran-data",
            title: "Sebaran data",
            type: "article",
            minutes: 8,
            body: [
              "Dua kelas bisa punya rata-rata nilai yang sama, 75, tetapi sangat berbeda. Kelas A semua siswanya dapat 70–80. Kelas B ada yang 40 dan ada yang 100. Yang membedakan adalah sebaran.",
              "Ukuran sebaran yang umum: range (maksimum − minimum) dan standar deviasi (rata-rata jarak setiap nilai dari mean). Semakin besar standar deviasi, semakin menyebar datanya.",
              "Saat melaporkan rata-rata, sertakan sebarannya. 'Rata-rata waktu kirim 2 hari' berbeda artinya kalau sebagian pesanan butuh 9 hari.",
            ],
            check: {
              prompt: "Standar deviasi yang besar berarti…",
              options: ["Data sangat rapi", "Nilai-nilai menyebar jauh dari rata-rata", "Rata-ratanya besar", "Datanya sedikit"],
              answer: 1,
              explanation: "Standar deviasi mengukur seberapa jauh nilai menyebar dari mean.",
            },
          },
          {
            slug: "korelasi-kausalitas",
            title: "Korelasi bukan kausalitas",
            type: "article",
            minutes: 8,
            body: [
              "Korelasi berarti dua hal bergerak bersama. Penjualan es krim dan kasus tenggelam sama-sama naik di musim panas. Tetapi es krim tidak menyebabkan orang tenggelam; keduanya disebabkan oleh cuaca panas.",
              "Faktor ketiga yang memengaruhi keduanya disebut confounder. Sebelum mengatakan 'A menyebabkan B', tanya: adakah hal lain yang bisa menjelaskan keduanya?",
              "Cara paling kuat membuktikan sebab-akibat adalah eksperimen, misalnya A/B test. Tanpa eksperimen, tulis 'berkaitan dengan', bukan 'menyebabkan'.",
            ],
            check: {
              prompt: "Toko yang memasang AC punya penjualan lebih tinggi. Kesimpulan paling hati-hati:",
              options: [
                "AC menyebabkan penjualan naik",
                "Pemasangan AC berkaitan dengan penjualan lebih tinggi; mungkin ada faktor lain",
                "AC tidak ada hubungannya",
                "Semua toko harus pasang AC",
              ],
              answer: 1,
              explanation: "Toko yang pasang AC mungkin juga toko yang lebih besar atau lebih ramai (confounder).",
            },
          },
        ],
      },
    ],
    test: {
      title: "Statistics Basics Check",
      type: "mcq",
      difficulty: 2,
      minutes: 20,
      questions: [
        {
          prompt: "Nilai: 2, 3, 3, 4, 100. Median-nya…",
          options: ["3", "22.4", "4", "100"],
          answer: 0,
          explanation: "Urutkan, ambil nilai tengah: 3.",
        },
        {
          prompt: "Pada data di atas, kenapa mean (22.4) menyesatkan?",
          options: ["Salah hitung", "Satu nilai ekstrem (100) menarik rata-rata ke atas", "Mean selalu salah", "Datanya terlalu sedikit"],
          answer: 1,
          explanation: "Outlier menarik mean menjauh dari sebagian besar data.",
        },
        {
          prompt: "Dua cabang punya rata-rata waktu layanan sama, tetapi cabang B standar deviasinya jauh lebih besar. Artinya…",
          options: [
            "Cabang B selalu lebih lambat",
            "Waktu layanan di cabang B lebih tidak konsisten",
            "Cabang B lebih cepat",
            "Tidak ada bedanya",
          ],
          answer: 1,
          explanation: "Sebaran besar = pengalaman pelanggan tidak konsisten.",
        },
        {
          prompt: "Kota dengan lebih banyak toko buku punya lebih banyak kasus pencurian. Penjelasan paling masuk akal:",
          options: [
            "Toko buku menyebabkan pencurian",
            "Kota besar punya lebih banyak toko buku dan lebih banyak pencurian (confounder: jumlah penduduk)",
            "Pencuri suka buku",
            "Datanya pasti salah",
          ],
          answer: 1,
          explanation: "Ukuran kota memengaruhi keduanya.",
        },
        {
          prompt: "Cara paling kuat membuktikan fitur baru menyebabkan kenaikan pembelian:",
          options: ["Melihat grafik sebelum-sesudah", "A/B test acak", "Bertanya ke manajer", "Menghitung korelasi"],
          answer: 1,
          explanation: "Eksperimen acak memisahkan efek fitur dari faktor lain.",
        },
      ],
    },
  },
  {
    slug: "sql-fundamentals",
    title: "SQL Fundamentals",
    tier: "supporting",
    order: 4,
    pos: { x: 290, y: 60 },
    why: "Company data lives in databases, and SQL is how you ask a database questions. It appears in almost every data analyst job posting.",
    prereqs: ["data-literacy"],
    modules: [
      {
        title: "Dasar Query",
        lessons: [
          {
            slug: "apa-itu-sql",
            title: "Apa itu SQL?",
            type: "article",
            minutes: 6,
            body: [
              "SQL (Structured Query Language) adalah bahasa untuk bertanya ke database. Database menyimpan tabel, mirip spreadsheet, tetapi bisa berisi jutaan baris dan dipakai banyak orang sekaligus.",
              "Kamu menulis query, database menjalankannya, lalu mengembalikan hasil berupa tabel. Query tidak mengubah data asli kecuali kamu memakai perintah seperti UPDATE atau DELETE; analyst hampir selalu hanya membaca dengan SELECT.",
              "Hampir semua database (PostgreSQL, MySQL, BigQuery) memakai SQL dengan dialek yang sedikit berbeda, tetapi dasarnya sama.",
            ],
            check: {
              prompt: "Perintah SQL yang paling sering dipakai analyst untuk membaca data adalah…",
              options: ["DELETE", "SELECT", "UPDATE", "DROP"],
              answer: 1,
              explanation: "SELECT membaca data tanpa mengubahnya.",
            },
          },
          {
            slug: "select-where",
            title: "SELECT dan WHERE",
            type: "exercise",
            minutes: 10,
            body: [
              "SELECT memilih kolom, FROM menentukan tabel, WHERE menyaring baris.",
              "Teks ditulis dengan tanda kutip tunggal. Gabungkan syarat dengan AND (semua harus benar) atau OR (salah satu benar).",
            ],
            code: "SELECT id_pesanan, kota, total\nFROM pesanan\nWHERE kota = 'Bandung' AND total > 100000;",
            check: {
              prompt: "Bagian query yang menyaring baris adalah…",
              options: ["SELECT", "FROM", "WHERE", "ORDER BY"],
              answer: 2,
              explanation: "WHERE menyaring baris berdasarkan syarat.",
            },
          },
          {
            slug: "order-limit",
            title: "ORDER BY dan LIMIT",
            type: "exercise",
            minutes: 8,
            body: [
              "ORDER BY mengurutkan hasil. Tambahkan DESC untuk urutan dari besar ke kecil. LIMIT membatasi jumlah baris yang ditampilkan.",
              "Kombinasi ini menjawab pertanyaan 'top N': lima pesanan terbesar, sepuluh produk terlaris.",
            ],
            code: "SELECT id_pesanan, total\nFROM pesanan\nORDER BY total DESC\nLIMIT 5;",
            check: {
              prompt: "Untuk 5 pesanan dengan total terbesar, gunakan…",
              options: ["ORDER BY total ASC LIMIT 5", "ORDER BY total DESC LIMIT 5", "WHERE total = 5", "LIMIT 5 ORDER BY"],
              answer: 1,
              explanation: "Urutkan menurun, lalu ambil 5 teratas.",
            },
          },
        ],
      },
      {
        title: "Agregasi dan Join",
        lessons: [
          {
            slug: "group-by",
            title: "GROUP BY dan fungsi agregat",
            type: "exercise",
            minutes: 10,
            body: [
              "Fungsi agregat meringkas banyak baris: COUNT, SUM, AVG, MIN, MAX. GROUP BY membagi baris ke kelompok sebelum diringkas.",
              "Ini versi SQL dari pivot table. Setiap kolom di SELECT yang bukan agregat harus ada di GROUP BY.",
              "HAVING menyaring hasil setelah dikelompokkan, misalnya hanya kota dengan lebih dari 100 pesanan.",
            ],
            code: "SELECT kota, COUNT(*) AS jumlah_pesanan, SUM(total) AS omzet\nFROM pesanan\nGROUP BY kota\nHAVING COUNT(*) > 100;",
            check: {
              prompt: "Untuk menyaring hasil SETELAH GROUP BY, gunakan…",
              options: ["WHERE", "HAVING", "LIMIT", "ORDER BY"],
              answer: 1,
              explanation: "WHERE menyaring baris sebelum dikelompokkan; HAVING menyaring kelompok.",
            },
          },
          {
            slug: "join-dasar",
            title: "Dasar JOIN",
            type: "exercise",
            minutes: 12,
            body: [
              "Data sering tersebar di beberapa tabel. Tabel pesanan menyimpan id_pelanggan; tabel pelanggan menyimpan nama dan kota. JOIN menggabungkan keduanya lewat kolom yang sama.",
              "INNER JOIN hanya mengambil baris yang cocok di kedua tabel. LEFT JOIN mengambil semua baris dari tabel kiri, walaupun tidak ada pasangannya (kolom dari tabel kanan akan kosong).",
              "Setelah JOIN, cek jumlah baris. Kalau tiba-tiba bertambah, mungkin satu baris cocok dengan banyak baris di tabel lain (duplikasi).",
            ],
            code: "SELECT p.id_pesanan, c.nama, p.total\nFROM pesanan p\nLEFT JOIN pelanggan c ON c.id = p.id_pelanggan;",
            check: {
              prompt: "Kamu ingin SEMUA pesanan, termasuk yang pelanggannya tidak ada di tabel pelanggan. Pakai…",
              options: ["INNER JOIN", "LEFT JOIN dari pesanan ke pelanggan", "GROUP BY", "WHERE"],
              answer: 1,
              explanation: "LEFT JOIN mempertahankan semua baris tabel kiri.",
            },
          },
        ],
      },
    ],
    test: {
      title: "SQL Querying Challenge",
      type: "practical",
      difficulty: 2,
      minutes: 30,
      questions: [
        {
          prompt: "Query mana yang menampilkan pesanan dari Jakarta dengan total di atas 50.000?",
          options: [
            "SELECT * FROM pesanan WHERE kota = 'Jakarta' OR total > 50000;",
            "SELECT * FROM pesanan WHERE kota = 'Jakarta' AND total > 50000;",
            "SELECT * FROM pesanan GROUP BY kota;",
            "SELECT kota, total FROM pesanan;",
          ],
          answer: 1,
          explanation: "Kedua syarat harus benar → AND.",
        },
        {
          prompt: "Query untuk jumlah pesanan per kota:",
          options: [
            "SELECT kota, COUNT(*) FROM pesanan GROUP BY kota;",
            "SELECT COUNT(kota) FROM pesanan;",
            "SELECT kota FROM pesanan ORDER BY kota;",
            "SELECT * FROM pesanan WHERE COUNT(*) > 0;",
          ],
          answer: 0,
          explanation: "GROUP BY kota lalu COUNT(*) per kelompok.",
        },
        {
          prompt: "Kenapa query ini error? SELECT kota, produk, SUM(total) FROM pesanan GROUP BY kota;",
          options: [
            "SUM tidak boleh dipakai",
            "Kolom 'produk' tidak diagregasi dan tidak ada di GROUP BY",
            "Harus pakai ORDER BY",
            "Tabelnya salah",
          ],
          answer: 1,
          explanation: "Kolom non-agregat di SELECT harus ada di GROUP BY.",
        },
        {
          prompt: "Tiga produk terlaris berdasarkan jumlah terjual:",
          options: [
            "SELECT produk, SUM(qty) AS terjual FROM pesanan GROUP BY produk ORDER BY terjual DESC LIMIT 3;",
            "SELECT produk FROM pesanan LIMIT 3;",
            "SELECT produk, qty FROM pesanan ORDER BY qty LIMIT 3;",
            "SELECT TOP produk FROM pesanan;",
          ],
          answer: 0,
          explanation: "Jumlahkan per produk, urutkan menurun, ambil 3.",
        },
        {
          prompt: "Setelah JOIN pesanan dengan pelanggan, jumlah baris naik dari 1.000 jadi 1.300. Kemungkinan penyebab:",
          options: [
            "JOIN selalu menambah baris",
            "Ada pelanggan yang muncul lebih dari sekali di tabel pelanggan (duplikat kunci)",
            "Database error",
            "LEFT JOIN menghapus baris",
          ],
          answer: 1,
          explanation: "Kunci duplikat di tabel kanan membuat satu pesanan cocok dengan beberapa baris.",
        },
      ],
    },
  },
];
