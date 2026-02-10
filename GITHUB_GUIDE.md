# 📤 Cara Upload ke GitHub

## Langkah 1: Buat Repository di GitHub

1. **Buka [github.com](https://github.com)** dan login
2. Klik tombol **"+"** di pojok kanan atas
3. Pilih **"New repository"**
4. Isi form:
   - **Repository name**: `hutang-piutang` (atau nama lain yang Anda suka)
   - **Description**: `Aplikasi pencatatan hutang piutang PWA`
   - **Public/Private**: Pilih **Public** (biar orang lain bisa juga pakai)
5. **JANGAN centang** "Initialize this repository with a README"
6. **JANGAN centang** "Add .gitignore"
7. **JANGAN centang** "Choose a license"
8. Klik tombol **"Create repository"**

---

## Langkah 2: Copy URL Repository

Setelah repository dibuat, Anda akan melihat URL seperti:
```
https://github.com/USERNAME/hutang-piutang.git
```

**Copy URL ini!** (klik tombol copy icon)

---

## Langkah 3: Push Code ke GitHub

Di terminal/laptop Anda, jalankan perintah berikut satu per satu:

### 1. Cek status git (opsional)
```bash
cd /home/z/my-project
git status
```

### 2. Tambahkan remote GitHub
**Ganti `USERNAME` dengan username GitHub Anda dan `hutang-piutang` dengan nama repository Anda**

```bash
git remote add origin https://github.com/USERNAME/hutang-piutang.git
```

**Contoh** (jika username Anda "budi123"):
```bash
git remote add origin https://github.com/budi123/hutang-piutang.git
```

### 3. Cek remote (opsional)
```bash
git remote -v
```
Harus menampilkan URL repository Anda.

### 4. Push ke GitHub
```bash
git push -u origin master
```

Atau jika gagal, coba:
```bash
git branch -M main
git push -u origin main
```

---

## Langkah 4: Masukkan Username dan Password

Jika diminta:
- **Username**: Username GitHub Anda
- **Password**: Bukan password biasa, tapi **Personal Access Token**

### Cara Membuat Personal Access Token:

1. Buka [github.com/settings/tokens](https://github.com/settings/tokens)
2. Klik **"Generate new token"** → **"Generate new token (classic)"**
3. Beri nama (misal: "git-push")
4. Centang **"repo"** (untuk akses penuh ke repository)
5. Klik **"Generate token"**
6. **Copy token** yang muncul (disimpan baik-baik, tidak akan muncul lagi!)
7. Gunakan token ini sebagai password saat push

---

## ✅ Selesai!

Setelah berhasil:
- Buka repository GitHub Anda
- Semua file project akan muncul di sana
- Code sudah online!

---

## 🚨 Error yang Mungkin Terjadi:

### Error: "remote origin already exists"
```bash
# Hapus remote yang lama
git remote remove origin

# Tambahkan remote baru
git remote add origin https://github.com/USERNAME/hutang-piutang.git
```

### Error: "fatal: authentication failed"
- Pastikan menggunakan Personal Access Token, bukan password biasa
- Pastikan token punya permission "repo"

### Error: "Connection refused"
- Cek koneksi internet
- Pastikan URL repository benar

---

## 📝 Setelah Berhasil Push:

Setelah code di GitHub, langkah selanjutnya adalah **Deploy ke Vercel**:

1. Buka [vercel.com](https://vercel.com)
2. Login dengan GitHub
3. Klik "Add New Project"
4. Pilih repository `hutang-piutang`
5. Klik "Deploy"
6. Selesai! Aplikasi online!

---

## 🆘 Butuh Bantuan?

Jika error atau bingung di langkah mana pun, tanya saja!
- "Gagal di step X, errornya: [copy error message]"
- Saya akan bantu selesaikan! 😊
