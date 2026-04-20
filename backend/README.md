# FBB Poster Insight - Backend ⚙️

Bagian backend dari **FBB Poster Insight** yang bertanggung jawab atas pengolahan data, integrasi AI, dan manajemen penyimpanan awan.

## 🚀 Fitur Backend
- **RESTful API**: Endpoint terstruktur untuk manajemen poster, paket, dan autentikasi.
- **Gemini AI Integration**: Memproses gambar menggunakan `gemini-1.5-flash` untuk ekstraksi data otomatis.
- **Cloud Storage Integration**: Proxy dan upload langsung ke Google Cloud Storage.
- **Relational Mapping**: Manajemen database PostgreSQL menggunakan Sequelize ORM.
- **Session Management**: Autentikasi berbasis session untuk keamanan akses.

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL & Sequelize
- **AI**: Google Generative AI (@google/generative-ai)
- **Cloud**: Google Cloud Storage (@google-cloud/storage)

## 🚦 Cara Menjalankan
1. Pastikan Anda memiliki file `.env` di direktori ini (lihat `README.md` utama untuk detail variabel).
2. Instal dependensi:
   ```bash
   # Disarankan dijalankan dari root direktori karena package.json berada di root
   npm install
   ```
3. Jalankan server:
   ```bash
   node server.js
   ```

## 📂 Struktur Folder
- `models/`: Definisi schema database (Sequelize).
- `routes/`: Handler untuk endpoint API.
- `utils/`: Utilitas untuk integrasi Gemini AI dan bantuan lainnya.
- `uploads/`: Penyimpanan sementara (opsional, aplikasi ini mengutamakan GCS).

---
*Dibuat dengan ❤️ untuk Telkomsel FBB Analytics.*
