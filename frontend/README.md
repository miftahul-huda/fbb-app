# FBB Poster Insight - Frontend 🌐

Bagian frontend dari aplikasi **FBB Poster Insight**, dibangun menggunakan React.js dan Vite untuk memberikan pengalaman pengguna yang cepat dan interaktif dalam menganalisis paket broadband.

## 🚀 Fitur Frontend
- **High-Performance Dashboard**: Menggunakan Recharts untuk visualisasi data harga dan kecepatan internet.
- **AI-Powered Upload**: Antarmuka untuk mengunggah poster dan menampilkan hasil ekstraksi Gemini AI secara real-time.
- **Modern Animations**: Transisi antar halaman yang halus didukung oleh Framer Motion.
- **Fully Responsive**: Dioptimalkan untuk desktop dan mobile menggunakan Tailwind CSS.

## 🛠️ Tech Stack
- **Library Inti**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS, Lucide React
- **Chart**: Recharts
- **State & Routing**: React Router DOM (v7), Context API

## 🚦 Cara Menjalankan
1. Pastikan Anda berada di direktori `frontend`.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Build untuk produksi:
   ```bash
   npm run build
   ```

## 📂 Struktur Folder
- `src/components`: Komponen UI modular (Header, Card, Modal, dll).
- `src/pages`: Halaman utama aplikasi (Dashboard, Insights, Gallery, Login).
- `src/context`: Pengelolaan state global untuk autentikasi.
- `src/assets`: Gambar dan gaya statis.

---
*Dibuat dengan ❤️ untuk Telkomsel FBB Analytics.*
