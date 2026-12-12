# Weddikuh

Weddikuh adalah aplikasi perencana pernikahan berbasis AI untuk membantu pasangan merancang pernikahan impian di Indonesia. Aplikasi ini menyediakan pengaturan preferensi pernikahan, pencarian vendor dan venue, pengelolaan anggaran, serta rekomendasi rencana yang dipersonalisasi melalui Gemini AI.

## Fitur

- Preferensi pernikahan, termasuk tanggal, kota, anggaran, jumlah tamu, konsep, dan jenis venue
- Pencarian vendor dengan filter kategori, kota, harga, tanggal, dan pengurutan
- Pencarian venue dengan filter lokasi dan jenis venue
- Perencanaan anggaran dalam rupiah (IDR)
- Dashboard persiapan pernikahan dan daftar tugas
- Rekomendasi vendor dan alokasi anggaran oleh Gemini AI
- Validasi rekomendasi agar tetap berdasarkan data vendor yang tersedia
- Antarmuka responsif untuk desktop dan perangkat mobile

## Teknologi

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Express
- Google Gemini API melalui `@google/genai`
- Bun atau npm

## Persyaratan

- Node.js 20 atau lebih baru
- Bun atau npm
- Gemini API key untuk menghasilkan rencana AI

## Instalasi

1. Clone repository:

```bash
git clone https://github.com/Ismatulsyantik/wedingkuh.git
cd wedingkuh
```

2. Instal dependensi:

```bash
bun install
```

3. Buat file environment:

```bash
cp .env.example .env
```

4. Isi nilai environment yang diperlukan pada `.env`:

```env
GEMINI_API_KEY="your-gemini-api-key"
PORT=3000
```

## Menjalankan Aplikasi

### Mode development

```bash
bun run dev
```

Aplikasi tersedia di `http://localhost:3000`.

### Production

```bash
bun run build
bun run start
```

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `bun run dev` | Menjalankan server development dan Vite middleware |
| `bun run build` | Membuat build production ke folder `dist` |
| `bun run start` | Menjalankan aplikasi dari build production |
| `bun run preview` | Menjalankan preview Vite |
| `bun run lint` | Menjalankan pemeriksaan TypeScript |
| `bun run clean` | Menghapus folder `dist` dan `server.js` |

## API

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/health` | Memeriksa status server |
| `GET` | `/api/vendors` | Mendapatkan katalog vendor demo beserta kategorinya |
| `POST` | `/api/ai/plan` | Membuat rencana pernikahan menggunakan preferensi pengguna |

Contoh pemanggilan `/api/ai/plan`:

```json
{
  "preferences": {
    "coupleNames": "Ayu & Budi",
    "weddingDate": "2027-06-12",
    "city": "Jakarta",
    "totalBudget": 150000000,
    "guestCount": 300,
    "concept": "Modern",
    "venueType": "Ballroom"
  },
  "selectedVendorIds": []
}
```

## Environment Variables

| Variabel | Wajib | Deskripsi |
| --- | :---: | --- |
| `GEMINI_API_KEY` | Ya untuk fitur AI | API key untuk Google Gemini |
| `PORT` | Tidak | Port server; default `3000` |
| `APP_URL` | Tidak | URL publik aplikasi yang digunakan sebagai referensi hosting |

Tanpa `GEMINI_API_KEY`, endpoint `/api/ai/plan` akan mengembalikan status `503`.
