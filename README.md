# Weekly Habit Tracker & Kaji Ulang Tracker — Prosus Inten

Aplikasi web untuk mengisi 2 lembar tracker dari Prosus Inten Jawa Timur (file `Habit_Tracker.pdf`):

1. **Weekly Habit Tracker** — Bulan, Minggu ke-, Waktu, Habits List, dan centang SUN–SAT
2. **Kaji Ulang Tracker** — Nama, Bulan, Tanggal 1–31, Mata Pelajaran, durasi belajar 0,5–3,5 jam (✓ = sangat puas, ✕ = kurang puas), dan Emoji Refleksi 😡 🙁 😐 🙂 🤩

Tanpa server, tanpa akun, tanpa install. Semua data tersimpan otomatis di browser (localStorage).

## Fitur
- Tambah / hapus baris habit, klik kotak untuk centang
- Klik sel durasi kaji ulang: kosong → ✓ → ✕ → kosong
- Jumlah hari kaji ulang menyesuaikan bulan yang dipilih (28–31 hari)
- Statistik: % centang minggu ini, total hari & jam belajar
- **Cetak / Simpan PDF** (tombol Print — layout mengikuti lembar asli)
- **Export / Import JSON** untuk backup atau pindah perangkat
- Reset semua isian

## Cara pakai (langsung)
Buka `index.html` di browser. Selesai.

## Cara taruh di GitHub + online gratis (GitHub Pages)
1. Buat repo baru di github.com, nama misalnya `habit-tracker` (Public)
2. Upload 3 file ini ke repo: `index.html`, `style.css`, `script.js` (tambah file ini `README.md` juga boleh)
   - Di halaman repo: **Add file → Upload files** → drag semua file → **Commit changes**
3. Aktifkan Pages: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**
4. Tunggu ±1 menit, situsmu live di:
   `https://<username-github>.github.io/habit-tracker/`

### Lewat git (opsional)
```bash
git clone https://github.com/<username>/habit-tracker.git
cd habit-tracker
# salin index.html, style.css, script.js, README.md ke folder ini
git add . && git commit -m "Habit Tracker Prosus Inten" && git push
```

## Struktur file
```
habit-tracker/
├── index.html   # halaman & kedua tracker
├── style.css    # tampilan (tema krem/cokelat lembar asli) + layout cetak
├── script.js    # logika: centang, durasi, statistik, simpan lokal, export/import
└── README.md
```

## Catatan privasi
Data hanya ada di browser masing-masing siswa (localStorage per perangkat). Tidak ada data yang dikirim ke mana pun. Gunakan Export JSON bila ingin backup / mengumpulkan hasil.
