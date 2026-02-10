# 📱 Cara Install Aplikasi di Android

## Apa yang Perlu Anda Lakukan:

Aplikasi ini adalah **PWA (Progressive Web App)** - artinya tidak perlu download dari Play Store, tapi cukup install langsung dari browser di HP Android Anda.

---

## 🔧 Pilih Cara Sesuai Kemampuan Anda:

### ✅ Cara Paling Mudah (Disarankan): Deploy ke Vercel

Vercel adalah platform hosting gratis dan sangat mudah digunakan.

#### Langkah-langkah:

1. **Siapkan Akun GitHub**
   - Buka [github.com](https://github.com)
   - Daftar gratis (kalau belum punya)
   - Buat repository baru
   - Upload semua file project ini ke GitHub

2. **Deploy ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Login dengan akun GitHub Anda
   - Klik **"Add New"** → **"Project"**
   - Pilih repository yang sudah Anda buat tadi
   - Klik **"Deploy"**
   - Tunggu beberapa detik sampai selesai

3. **Install di HP Android**
   - Setelah deploy selesai, Vercel akan memberikan link (contoh: `https://hutang-piutang.vercel.app`)
   - Buka link tersebut di browser Chrome di HP Android Anda
   - Tunggu muncul notifikasi **"Install App"** atau **"Tambahkan ke Layar Utama"**
   - Klik **"Install"**
   - Selesai! Aplikasi sudah di HP Anda

---

### 🌐 Cara Alternatif: Deploy ke Netlify

Netlify juga gratis dan mudah.

#### Langkah-langkah:

1. **Buka Netlify**
   - Kunjungi [app.netlify.com](https://app.netlify.com)
   - Daftar/login gratis

2. **Deploy**
   - Klik **"Add new site"** → **"Deploy manually"**
   - Drag & drop semua file project ke area upload
   - Tunggu proses upload selesai
   - Anda akan dapat link aplikasi

3. **Install di HP**
   - Buka link di browser Chrome HP Android
   - Klik **"Install"** saat muncul notifikasi
   - Selesai!

---

### 💻 Cara 3: Gunakan Local Tunnel (Untuk Testing Saja)

Jika ingin mencoba dulu tanpa deploy permanen:

#### Menggunakan Ngrok:

1. **Install Ngrok** di laptop:
   ```bash
   # Download dari https://ngrok.com/download
   # Extract dan jalankan
   ```

2. **Jalankan Aplikasi**:
   ```bash
   bun run dev
   ```

3. **Buka Tunnel** (di terminal lain):
   ```bash
   ngrok http 3000
   ```

4. **Copy Link** yang diberikan ngrok (contoh: `https://abc123.ngrok.io`)

5. **Buka Link di HP Android** (pastikan HP dan laptop di jaringan yang sama atau internet aktif)

6. **Install** dengan klik notifikasi "Install App"

**Catatan**: Link ngrok bersifat sementara, berubah setiap kali restart.

---

## 📋 Yang Anda Butuhkan:

- ✅ Laptop (yang Anda pakai sekarang)
- ✅ Akun GitHub (gratis)
- ✅ HP Android
- ✅ Koneksi internet
- ✅ Browser Chrome di HP Android

---

## 🎯 Rekomendasi Saya:

**Gunakan Vercel** karena:
- Gratis sepenuhnya
- Sangat mudah (hanya klik-klik)
- Cepat deploy
- Link permanen (tidak berubah-ubah)
- Bisa update kapan saja dengan commit ke GitHub

---

## ⚡ Langkah Singkat Deploy ke Vercel:

1. Upload code ke GitHub
2. Buka vercel.com, login dengan GitHub
3. Klik "Add New Project"
4. Pilih repository Anda
5. Klik "Deploy"
6. Copy link hasil deploy
7. Buka di HP Android dan install!

---

## 🆘 Butuh Bantuan?

Jika bingung di langkah mana pun, tanyakan saja! Saya akan bantu step by step.

---

## 📱 Setelah Berhasil Deploy:

- Aplikasi akan punya URL permanen (contoh: `hutang-piutang.vercel.app`)
- Anda bisa share URL ke orang lain
- Orang lain juga bisa install aplikasi ini di HP mereka
- Setiap kali Anda update code, cukup push ke GitHub, Vercel akan otomatis update

---

**Mulai dari upload ke GitHub dulu ya! Kalau bingung cara upload ke GitHub, tanya saya saja.** 😊
