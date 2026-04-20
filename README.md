# FBB Poster Insight 🚀
### AI-Powered Fixed Broadband Package Analyzer

**FBB Poster Insight** adalah aplikasi full-stack yang dirancang untuk mempermudah analisis paket internet (Fixed Broadband) dari berbagai provider di Indonesia (seperti Telkomsel, Biznet, FirstMedia, MyRepublic, dll). Dengan menggunakan kekuatan AI (Google Gemini 1.5 Flash), aplikasi ini dapat mengekstrak data dari poster promosi secara otomatis dan menyajikan perbandingan harga serta kecepatan dalam dashboard yang interaktif.

---

## ✨ Fitur Utama

- 🧠 **AI Extraction**: Menggunakan Google Gemini 1.5 Flash untuk membaca teks dan konteks dari gambar poster.
- 📊 **Insight Analytics**: Dashboard interaktif yang menampilkan rata-rata harga per Mbps dan perbandingan performa antar provider.
- 🖼️ **Gallery Management**: Kelola koleksi poster paket internet dengan penyimpanan berbasis Google Cloud Storage.
- 🔐 **Secure Authentication**: Sistem login yang aman untuk menjaga integritas data paket.
- 📱 **Responsive Design**: Tampilan modern dan premium yang optimal di berbagai perangkat.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Sequelize
- **Database**: PostgreSQL
- **Storage**: Google Cloud Storage (GCS)
- **AI**: Google Generative AI (Gemini SDK)

---

## 🚀 Persiapan Linkungan (Setup)

### Prasyarat
- Node.js (v20+)
- PostgreSQL
- Akun Google Cloud (untuk API Key & Cloud Storage)

### 1. Kloning Repositori
```bash
git clone https://github.com/mhuda/fbb-app.git
cd fbb-app
```

### 2. Konfigurasi Backend
Buat file `/backend/.env` dan lengkapi variabel berikut:
```env
DB_HOST=your_db_host
DB_NAME=fbb
DB_USER=your_db_user
DB_PASS=your_db_password
DB_PORT=5432
PORT=5001
SESSION_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Instalasi & Menjalankan Aplikasi
#### Backend
```bash
# Dari root direktori
npm install
node backend/server.js
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🐳 Docker Deployment

Aplikasi ini sudah mendukung Docker melalui multi-stage build.

```bash
# Build dan jalankan image
docker build -t fbb-app .
docker run -p 8080:8080 --env-file ./backend/.env fbb-app
```

---

## ☁️ Deployment ke Google Cloud Run

Aplikasi ini dapat dideploy dengan mudah ke **Google Cloud Run** menggunakan perintah `gcloud`.

### 1. Prasyarat
- Pastikan [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) sudah terinstal.
- Aktifkan API berikut di proyek GCP Anda:
  - Cloud Run API
  - Cloud Build API
  - Artifact Registry API

### 2. Deployment Langsung dari Source
Jalankan perintah berikut di root direktori proyek:

```bash
gcloud run deploy fbb-insight \
  --source . \
  --platform managed \
  --region asia-southeast2 \
  --allow-unauthenticated
```

### 3. Konfigurasi Environment Variables
Setelah dideploy, Anda perlu mengatur variabel lingkungan (Environment Variables) melalui Konsol Google Cloud atau dengan menambahkan flag `--set-env-vars` pada perintah deploy di atas. Pastikan semua variabel dari `.env` (seperti `DB_HOST`, `GEMINI_API_KEY`, dll) sudah terisi.

---

## 📐 Arsitektur Folder

```text
.
├── backend/            # Express.js Server & Business Logic
│   ├── models/         # Sequelize Models (Poster, Package, User)
│   ├── routes/         # API Endpoints
│   ├── utils/          # AI Integration (Gemini) & Helpers
│   └── server.js       # Entry point backend
├── frontend/           # React App (Vite)
│   ├── src/
│   │   ├── components/ # Reusable UI Components
│   │   ├── pages/      # Dashboard, Analytics, Login, Gallery
│   │   └── context/    # State Management (Auth)
├── Dockerfile          # Production Docker Build
└── package.json        # Backend dependencies & scripts
```

---

## 🤝 Kontribusi
Kontribusi selalu terbuka! Silakan fork repositori ini dan buat Pull Request untuk perbaikan atau fitur baru.

## 📄 Lisensi
Distributed under the ISC License.

---
*Dibuat untuk Telkomsel FBB Analytics Team.*
