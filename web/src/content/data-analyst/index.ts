import type { AssessmentQuestion, LessonContent, SkillContent, StageContent } from "../types";
import { skillsA } from "./skills-a";
import { skillsB } from "./skills-b";
import { shuffleQuestion } from "../shuffle";

export const DATA_ANALYST = "data-analyst";

export const skills: SkillContent[] = [...skillsA, ...skillsB].sort((a, b) => a.order - b.order);

// Initial Career Assessment (APP_SPEC §5.7): 3 questions × 6 skills.
export const assessmentSkills = [
  "data-literacy",
  "spreadsheet-analysis",
  "statistics-basics",
  "sql-fundamentals",
  "data-visualization",
  "analytical-thinking",
];

export const assessmentQuestions: AssessmentQuestion[] = [
  // Data Literacy
  {
    skill: "data-literacy",
    prompt: "Apa yang dimaksud dengan record dalam sebuah dataset?",
    options: ["Nama kolom", "Satu baris data yang mewakili satu objek atau kejadian", "Rumus dalam spreadsheet", "Grafik visualisasi"],
    answer: 1,
    explanation: "Record adalah satu baris: satu objek atau satu kejadian.",
  },
  {
    skill: "data-literacy",
    prompt: "Kolom 'nomor_pelanggan' berisi angka. Operasi yang masuk akal adalah…",
    options: ["Menjumlahkannya", "Menghitung rata-ratanya", "Menghitung berapa pelanggan unik", "Mengalikannya"],
    answer: 2,
    explanation: "Nomor pelanggan adalah label; yang bermakna adalah menghitung jumlah unik.",
  },
  {
    skill: "data-literacy",
    prompt: "Di tabel 'pelanggan', satu baris biasanya mewakili…",
    options: ["Satu transaksi", "Satu pelanggan", "Satu produk", "Satu bulan"],
    answer: 1,
    explanation: "Grain tabel pelanggan adalah satu pelanggan per baris.",
  },
  // Spreadsheet
  {
    skill: "spreadsheet-analysis",
    prompt: "Formula untuk menjumlahkan sel D2 sampai D50:",
    options: ["=TOTAL(D2-D50)", "=SUM(D2:D50)", "=ADD(D2,D50)", "=D2+D50"],
    answer: 1,
    explanation: "SUM dengan rentang D2:D50.",
  },
  {
    skill: "spreadsheet-analysis",
    prompt: "Menghitung berapa kali 'Jakarta' muncul di kolom B:",
    options: ["=SUM(B:B)", "=COUNTIF(B:B, \"Jakarta\")", "=FIND(\"Jakarta\")", "=COUNT(B:B)"],
    answer: 1,
    explanation: "COUNTIF menghitung sel yang cocok dengan syarat.",
  },
  {
    skill: "spreadsheet-analysis",
    prompt: "Cara tercepat membuat ringkasan 'total penjualan per kota per bulan':",
    options: ["Mengetik manual", "Pivot table", "Sort A-Z", "Conditional formatting"],
    answer: 1,
    explanation: "Pivot table merangkum data per kategori.",
  },
  // Statistics
  {
    skill: "statistics-basics",
    prompt: "Nilai: 1, 2, 2, 3, 50. Ringkasan yang paling mewakili sebagian besar data:",
    options: ["Mean (11.6)", "Median (2)", "Maksimum (50)", "Jumlah (58)"],
    answer: 1,
    explanation: "Satu nilai ekstrem menarik mean; median lebih mewakili.",
  },
  {
    skill: "statistics-basics",
    prompt: "Penjualan payung dan jumlah orang sakit flu sama-sama naik. Kesimpulan paling tepat:",
    options: ["Payung menyebabkan flu", "Keduanya mungkin dipengaruhi musim hujan", "Flu menyebabkan orang beli payung", "Tidak ada hubungan apa pun"],
    answer: 1,
    explanation: "Korelasi bukan kausalitas; ada faktor ketiga (musim).",
  },
  {
    skill: "statistics-basics",
    prompt: "Standar deviasi mengukur…",
    options: ["Nilai tengah", "Seberapa menyebar data dari rata-rata", "Nilai terbesar", "Jumlah data"],
    answer: 1,
    explanation: "Standar deviasi adalah ukuran sebaran.",
  },
  // SQL
  {
    skill: "sql-fundamentals",
    prompt: "Perintah SQL untuk mengambil data dari tabel:",
    options: ["GET", "SELECT", "TAKE", "OPEN"],
    answer: 1,
    explanation: "SELECT membaca data.",
  },
  {
    skill: "sql-fundamentals",
    prompt: "Bagian query yang menyaring baris berdasarkan syarat:",
    options: ["FROM", "WHERE", "ORDER BY", "LIMIT"],
    answer: 1,
    explanation: "WHERE menyaring baris.",
  },
  {
    skill: "sql-fundamentals",
    prompt: "SELECT kota, COUNT(*) FROM pesanan GROUP BY kota; menghasilkan…",
    options: ["Semua pesanan", "Jumlah pesanan per kota", "Daftar kota tanpa angka", "Error"],
    answer: 1,
    explanation: "GROUP BY kota + COUNT(*) = jumlah pesanan per kota.",
  },
  // Data Visualization
  {
    skill: "data-visualization",
    prompt: "Menampilkan tren jumlah pengguna selama 12 bulan:",
    options: ["Pie chart", "Line chart", "Tabel", "Scatter plot"],
    answer: 1,
    explanation: "Tren waktu → line chart.",
  },
  {
    skill: "data-visualization",
    prompt: "Bar chart dengan sumbu Y mulai dari 90 berisiko…",
    options: ["Lebih akurat", "Membesar-besarkan perbedaan kecil", "Tidak masalah", "Lebih mudah dibaca"],
    answer: 1,
    explanation: "Bar butuh baseline nol agar panjangnya jujur.",
  },
  {
    skill: "data-visualization",
    prompt: "Judul grafik yang paling baik:",
    options: ["Grafik penjualan", "Data Q3", "Penjualan online naik 25% sejak gratis ongkir", "Bar chart"],
    answer: 2,
    explanation: "Judul yang menyatakan kesimpulan.",
  },
  // Analytical Thinking
  {
    skill: "analytical-thinking",
    prompt: "Atasan bilang 'jumlah pengguna aplikasi turun'. Pertanyaan pertama terbaik:",
    options: [
      "Kita harus pasang iklan?",
      "Turun dibanding kapan, di segmen mana, dan diukur dengan apa?",
      "Siapa yang salah?",
      "Bisa ganti desain?",
    ],
    answer: 1,
    explanation: "Perjelas masalah sebelum mencari solusi.",
  },
  {
    skill: "analytical-thinking",
    prompt: "Omzet = jumlah pembeli × rata-rata belanja. Jumlah pembeli naik tapi omzet turun. Artinya…",
    options: ["Data salah", "Rata-rata belanja per pembeli turun", "Pembeli berkurang", "Tidak bisa disimpulkan apa pun"],
    answer: 1,
    explanation: "Kalau satu faktor naik dan hasil turun, faktor lain pasti turun.",
  },
  {
    skill: "analytical-thinking",
    prompt: "Menilai kepuasan hanya dari pengguna yang masih aktif berisiko…",
    options: ["Survivorship bias", "Overfitting", "Tidak ada risiko", "Double counting"],
    answer: 0,
    explanation: "Pengguna yang tidak puas mungkin sudah berhenti.",
  },
];

// Roadmap stages (APP_SPEC §5.15).
export const stages: StageContent[] = [
  {
    order: 1,
    title: "Explore the career",
    summary: "Understand what a data analyst really does.",
    rule: { kind: "career_chosen" },
    milestones: ["Read the Data Analyst career page", "Choose Data Analyst as your career"],
  },
  {
    order: 2,
    title: "Build foundations",
    summary: "The three skills everything else builds on.",
    rule: { kind: "skills_completed", skills: ["data-literacy", "spreadsheet-analysis", "statistics-basics"] },
    milestones: ["Data Literacy verified", "Spreadsheet Analysis verified", "Statistics Basics verified"],
  },
  {
    order: 3,
    title: "Practice core skills",
    summary: "The daily toolkit of a junior analyst.",
    rule: {
      kind: "skills_completed",
      skills: ["sql-fundamentals", "data-cleaning", "analytical-thinking", "data-visualization"],
    },
    milestones: ["SQL Fundamentals verified", "Data Cleaning verified", "Analytical Thinking verified", "Data Visualization verified"],
  },
  {
    order: 4,
    title: "Advanced skills",
    summary: "What separates a junior analyst from a strong one.",
    rule: { kind: "skills_completed", skills: ["advanced-sql", "dashboard-development", "business-reporting"] },
    milestones: ["Advanced SQL verified", "Dashboard Development verified", "Business Reporting verified"],
  },
  {
    order: 5,
    title: "Create portfolio evidence",
    summary: "Proof an employer can look at.",
    rule: { kind: "evidence", capstone: true, extra: 1 },
    milestones: ["Capstone project accepted", "One more piece of evidence accepted"],
  },
  {
    order: 6,
    title: "Get real-world experience",
    summary: "Use your skills outside of Journee.",
    rule: { kind: "experience", count: 1 },
    milestones: ["Add an internship, volunteer, freelance, or competition experience"],
  },
  {
    order: 7,
    title: "Prepare for applications",
    summary: "Ready to apply for internships and entry-level roles.",
    rule: { kind: "profile_ready", readiness: 70 },
    milestones: ["Profile complete (name, education, evidence)", "Readiness score of 70% or more"],
  },
];

const lessonIndex = new Map<string, LessonContent>();
for (const s of skills) {
  for (const m of s.modules) for (const l of m.lessons) lessonIndex.set(`${s.slug}/${l.slug}`, { ...l, check: shuffleQuestion(l.check) });
}

export function lessonContent(ref: string): LessonContent | undefined {
  return lessonIndex.get(ref);
}
