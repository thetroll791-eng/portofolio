<div align="center">

  <img src="docs/screenshot-desktop.jpg" alt="Tampilan desktop portofolio AD4M" width="820" />
  <br />
  <img src="docs/screenshot-mobile.jpg" alt="Tampilan ponsel portofolio AD4M" width="230" />

</div>

# AD4M — Portofolio

Portofolio 3D bertema Spider-Man untuk **AD4M** — cybersecurity developer.
Dibangun dengan Next.js + Three.js + Tailwind CSS + Framer Motion.

Proyek live lainnya: **[LinkSayang](https://linksayang.netlify.app/)** — web app
buat bikin pesan khusus untuk orang tersayang.

## Fitur

- **Hero 3D** — wireframe icosahedron + network sphere (Three.js), foto dalam
  kartu komik dengan efek tilt & glare, typewriter, counter animasi.
- **Animasi yang ringan** — entrance lewat keyframes CSS (jalan sejak HTML
  pertama), loop 3D/hujan matrix berhenti otomatis saat section tak terlihat
  atau tab tidak aktif, transisi UI terpusat di token easing/durasi.
- **Mode tenang** — sakelar animasi di navbar; menghormati
  `prefers-reduced-motion` sistem, pilihan manual tersimpan di localStorage,
  dan tanpa JS konten tetap tampil.
- **Section Musik** — playlist [Dongker — Melankolia
  Radikal](https://music.youtube.com/playlist?list=OLAK5uy_lhUt-ztlH-WAVZdjw6QkYZarOZvAm3VLU)
  di-embed lewat youtube-nocookie + kolom komentar (Giscus).
- **Form kontak serverless** — validasi + rate limit, opsi kirim ke email
  lewat Resend.
- **Aksesibilitas AA** — kontras teks ≥ 4,5:1, target sentuh ≥ 44px,
  skip-link, fokus keyboard, `aria-*` lengkap.
- **PWA-ready** — ikon tab/apple-touch/maskable digenerate dari foto
  (`scripts/gen-pwa-icons.py`).

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui (toast), Lucide icons |
| 3D & Animasi | Three.js, @react-three/fiber, Framer Motion |
| Font | Orbitron, Space Grotesk, JetBrains Mono |
| Deploy | Vercel (serverless, tanpa database) |

## Menjalankan di lokal

Prasyarat: **Node.js 20.9 atau lebih baru**.

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Sebelum deploy, pastikan
`npm run build` berhasil tanpa error.

## Upload ke GitHub

### Cara A — lewat browser (tanpa install apa pun)

1. Download proyek ini, lalu ekstrak folder-nya.
2. Buka [github.com/new](https://github.com/new) → isi nama repo (mis.
   `portofolio`) → **Create repository**. Untuk kolom komentar Giscus, repo
   harus **Public**.
3. Di halaman repo kosong, klik **uploading an existing file** (atau
   **Add file → Upload files**).
4. Drag seluruh isi folder proyek — termasuk file tersembunyi seperti
   `.gitignore` dan `.env.example` — lalu **Commit changes**.
5. Lanjut ke bagian **Deploy ke Vercel** di bawah.

### Cara B — lewat terminal (Git)

Dari dalam folder proyek:

```bash
git init
git add .
git commit -m "Rilis awal: portofolio AD4M"
git branch -M main
git remote add origin https://github.com/thetroll791-eng/portofolio.git
git push -u origin main
```

`.gitignore` sudah mengatur agar `node_modules/`, `.next/`, dan file `.env*`
tidak ikut ter-upload — jadi aman untuk di-push apa adanya.

### Cara C — mengganti isi repo yang sudah ada, sekaligus

Kalau repo di GitHub sudah berisi versi lama, isi folder proyek ini bisa
menggantinya **semuanya sekaligus** dalam satu commit: file baru masuk, file
lama yang tidak ada di folder ini terhapus — tanpa menghapus repo dan tanpa
menghapus file satu-satu.

1. Download proyek ini, ekstrak, lalu buka terminal di dalam folder hasil
   ekstrak (butuh [Git](https://git-scm.com/downloads)).
2. Jalankan:

   ```bash
   git init
   git remote add origin https://github.com/thetroll791-eng/portofolio.git
   git fetch origin main
   git reset --soft FETCH_HEAD   # ikuti riwayat repo; isi folder tidak diubah
   git add -A                    # stage file baru dan penghapusan file lama
   git commit -m "Ganti dengan versi bersih"
   git branch -M main            # pastikan nama branch main, walau Git memakai master
   git push -u origin main
   ```

   Saat push pertama, GitHub meminta login di browser. Riwayat lama tetap
   tersimpan di repo; hanya isi terbarunya yang diganti. Repo yang masih
   kosong memakai Cara B di atas. Kalau muncul
   `error: src refspec main does not match any`, berarti branch lokalnya belum
   bernama `main` atau commit-nya belum jadi — jalankan `git status`, lalu
   `git branch -M main` dan push ulang.

## Deploy ke Vercel

### Cara 1 — lewat GitHub (disarankan)

1. Pastikan repo sudah ada di GitHub (lihat bagian di atas).
2. Buka [vercel.com](https://vercel.com) → login pakai akun GitHub.
3. Klik **Add New → Project** → pilih repo portofolio ini.
4. Framework preset: **Next.js** (terdeteksi otomatis) — biarkan semua setting default.
5. Klik **Deploy**. 2–3 menit beres, langsung live di `nama-project.vercel.app`.
6. Setelah itu, setiap `git push` ke branch `main` otomatis memicu deploy baru.

### Cara 2 — lewat Vercel CLI

```bash
npm i -g vercel
vercel          # ikuti instruksinya
vercel --prod   # deploy production
```

> Project ini udah serverless-ready: nggak butuh database, dan output
> `standalone` otomatis dimatikan saat build di Vercel (lihat `next.config.ts`).

## Environment variable (opsional)

Daftar lengkap ada di [`.env.example`](.env.example). Di Vercel: **Settings → Environment Variables**.

| Variable              | Fungsi                                                        |
| --------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`| URL produksi buat metadata SEO — URL lengkap dengan `https://`, contoh: `https://ad4m.vercel.app` |
| `RESEND_API_KEY`      | Kalau diisi, pesan dari form kontak diteruskan ke email kamu  |
| `CONTACT_EMAIL`       | Tujuan penerusan pesan, contoh: `thetroll791@gmail.com`       |
| `NEXT_PUBLIC_GISCUS_REPO` | Repo buat kolom komentar, format: `user/repo`, mis. `thetroll791-eng/portofolio` |
| `NEXT_PUBLIC_GISCUS_REPO_ID` | ID repo dari giscus.app (lihat panduan di bawah) |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | Kategori Discussions, default: `Announcements` |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | ID kategori dari giscus.app |

> `NEXT_PUBLIC_SITE_URL` ditulis lengkap dengan `https://`. Kalau dikosongkan,
> domain produksi bawaan Vercel yang dipakai. Isi yang tidak valid (mis. ditulis
> `portofolio.vercel.app` saja) tidak membuat build gagal: domain produksi
> Vercel yang dipakai dan ada peringatan di log build.

> Tanpa `RESEND_API_KEY` form kontak tetap jalan (validasi + log), tapi
> pesannya nggak sampai ke inbox. Supaya pesan masuk ke email: daftar gratis
> di [resend.com](https://resend.com), buat API key, lalu set kedua variable
> di atas. Setelah deploy, bisa juga ganti ke domain sendiri di
> **Settings → Domains**.

## Aktifkan kolom komentar (Giscus)

Kolom komentar di bagian bawah section **Musik** pakai
[giscus](https://giscus.app) — komentarnya disimpan di GitHub Discussions,
gratis dan tanpa database. Selama env var giscus belum diset, yang tampil
adalah kartu pengganti yang tetap rapi.

Langkah aktivasi (±2 menit):

1. Pastikan repo portofolio ini **public** di GitHub.
2. Di halaman repo: **Settings → General → Features** → centang **Discussions**.
3. Buka [github.com/apps/giscus](https://github.com/apps/giscus) → **Install** → pilih repo portofolio.
4. Buka [giscus.app](https://giscus.app/id) → masukkan nama repo → pilih
   mapping **pathname** dan kategori **Announcements**.
5. Copy nilai `data-repo-id` dan `data-category-id` dari snippet yang muncul.
6. Di Vercel: **Settings → Environment Variables** → tambahkan 4 variable
   giscus dari tabel di atas (repo, repo ID, category, category ID).
7. **Deployments → Redeploy** — kolom komentar langsung aktif.

## Struktur singkat

```
src/app/                     → halaman utama, layout, metadata, API kontak
src/components/portfolio/    → semua section (hero, about, skills, proyek, musik, dst.)
src/components/ui/           → komponen toast (satu-satunya bagian shadcn/ui yang dipakai)
src/hooks/use-motion-pref.ts → sakelar animasi (sistem + manual, 3 lapis)
public/                      → foto & aset statis, ikon PWA
docs/                        → screenshot README
scripts/gen-pwa-icons.py     → generator ikon tab/PWA dari foto (Pillow)
scripts/postbuild.mjs        → penyalin aset untuk mode self-host (otomatis skip di Vercel)
```

## Catatan section Musik

Playlist "Melankolia Radikal" dari **Dongker** di-embed lewat YouTube
(youtube-nocookie). Kalau suatu saat playlist-nya dipindah/dihapus pemiliknya,
cukup ganti `listId` di `src/components/portfolio/music.tsx` dengan ID
playlist YouTube baru (bagian `list=` pada URL playlist).

## Kontak

- Email: <thetroll791@gmail.com>
- GitHub: [@thetroll791-eng](https://github.com/thetroll791-eng)
