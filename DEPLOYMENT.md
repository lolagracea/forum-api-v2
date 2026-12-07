# Requirement dan Langkah Deployment

Dokumen ini merangkum kebutuhan dan urutan kerja untuk men-deploy Forum API
ke server, lengkap dengan HTTPS, reverse proxy, dan pembatasan akses.

## 1. Requirement server

| Kebutuhan | Keterangan |
| --- | --- |
| Sistem operasi | Linux dengan akses root/sudo (disarankan Ubuntu 22.04 LTS) |
| RAM | Minimal 1 GB; bila tepat 1 GB, wajib menambah swap |
| IP publik | Statis. IP dinamis membuat domain putus saat server restart |
| Port terbuka | 22 (SSH), 80 (HTTP), 443 (HTTPS). Port 5000 **tidak** boleh publik |
| Domain | Subdomain `dcdg.xyz` dari dashboard Dicoding, atau domain sendiri |
| Uptime | Harus menyala hingga proses review selesai |

## 2. Requirement perangkat lunak

| Paket | Versi | Fungsi |
| --- | --- | --- |
| Node.js | 22 LTS | Runtime aplikasi |
| PostgreSQL | 14 atau lebih baru | Basis data |
| NGINX | stabil | Reverse proxy, HTTPS, limit access |
| Certbot | stabil | Penerbitan sertifikat Let's Encrypt |
| pm2 | terbaru | Menjaga aplikasi tetap berjalan |
| Git | terbaru | Menarik kode dari repository |

## 3. Requirement environment variable

Berkas `.env` dibuat manual di server karena tidak ikut ter-commit.
Gunakan `.env.example` sebagai acuan.

| Variabel | Nilai di produksi | Catatan |
| --- | --- | --- |
| `NODE_ENV` | `production` | Membuat aplikasi listen di `0.0.0.0` |
| `PORT` | `5000` | Wajib sama dengan `proxy_pass` pada `nginx.conf` |
| `HOST` | `0.0.0.0` | |
| `PGHOST` | `localhost` | |
| `PGPORT` | `5432` | |
| `PGUSER` | nama user database | |
| `PGPASSWORD` | kata sandi database | Berbeda dari lingkungan lokal |
| `PGDATABASE` | `forumapi` | |
| `ACCESS_TOKEN_KEY` | string acak | Berbeda dari lingkungan lokal |
| `REFRESH_TOKEN_KEY` | string acak | Berbeda dari lingkungan lokal |
| `ACCESS_TOKEN_AGE` | `3000` | |

Variabel berakhiran `_TEST` hanya dipakai saat pengujian dan tidak perlu diisi
di server produksi.

Membuat kunci acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Requirement GitHub Secrets

Diisi pada Settings → Secrets and variables → Actions.

| Secret | Isi |
| --- | --- |
| `SSH_HOST` | IP publik server |
| `SSH_USERNAME` | `ubuntu` (Ubuntu), `ec2-user` (Amazon Linux), atau sesuai penyedia |
| `SSH_PRIVATE_KEY` | Isi lengkap private key, termasuk baris `BEGIN` dan `END` |

## 5. Langkah pemasangan

### 5.1 Menyiapkan sistem

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs postgresql nginx git
sudo npm install -g pm2
```

Bila RAM hanya 1 GB, tambahkan swap terlebih dahulu:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 5.2 Menyiapkan basis data

```bash
sudo -u postgres psql
```

```sql
CREATE USER developer WITH PASSWORD 'kata-sandi-anda';
CREATE DATABASE forumapi OWNER developer;
\q
```

### 5.3 Menyiapkan aplikasi

```bash
git clone https://github.com/lolagracea/forum-api.git ~/forum-api
cd ~/forum-api
npm ci
cp .env.example .env
nano .env          # sesuaikan sesuai tabel pada bagian 3
npm run migrate
```

Jangan gunakan `npm ci --omit=dev`, karena `node-pg-migrate` berada di
`devDependencies` dan dibutuhkan oleh perintah migrasi.

### 5.4 Menjalankan aplikasi

```bash
pm2 start npm --name forum-api -- start
pm2 save
pm2 startup        # jalankan perintah yang ditampilkan
```

Nama proses `forum-api` harus sama dengan yang tertulis pada
`.github/workflows/cd.yml`.

Verifikasi dari dalam server:

```bash
curl -i http://localhost:5000/threads/xxx
```

Harus membalas JSON dengan status 404, bukan connection refused.

### 5.5 Mengarahkan domain

Buat A record pada subdomain yang menunjuk ke IP publik server, lalu tunggu
hingga propagasi selesai:

```bash
nslookup subdomain-anda.dcdg.xyz
```

Lanjutkan hanya setelah perintah di atas mengembalikan IP server.

### 5.6 Memasang NGINX

Pindahkan baris `limit_req_zone` dari `nginx.conf` ke dalam blok `http { }`
pada `/etc/nginx/nginx.conf`, lalu salin sisanya:

```bash
sudo cp ~/forum-api/nginx.conf /etc/nginx/sites-available/forum-api
sudo nano /etc/nginx/sites-available/forum-api   # ganti server_name
sudo ln -s /etc/nginx/sites-available/forum-api /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

### 5.7 Mengaktifkan HTTPS

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d subdomain-anda.dcdg.xyz
sudo nginx -t && sudo systemctl reload nginx
```

Certbot akan mengisi path sertifikat secara otomatis.

### 5.8 Mengaktifkan Continuous Deployment

Isi ketiga secret pada bagian 4, lalu jalankan ulang workflow CD dari tab
Actions hingga berhasil.

## 6. Verifikasi akhir

| Pemeriksaan | Cara | Hasil yang diharapkan |
| --- | --- | --- |
| HTTPS aktif | Buka `https://subdomain-anda.dcdg.xyz/threads/xxx` | JSON 404, gembok hijau |
| HTTP dialihkan | `curl -I http://subdomain-anda.dcdg.xyz` | 301 ke HTTPS |
| Port aplikasi tertutup | `curl http://IP-SERVER:5000` dari luar | Gagal terhubung |
| Limit access | Kirim lebih dari 90 permintaan dalam satu menit | Sebagian dibalas 429 |
| Bertahan setelah reboot | `sudo reboot`, tunggu, akses ulang | API tetap melayani |
| CD berjalan | Push ke `main` | Workflow hijau, perubahan tampil di server |
| Pengujian Postman | Jalankan collection V2 ke URL HTTPS | Seluruh assertion lulus |

## 7. Sebelum mengirim submission

Kosongkan basis data agar pengujian reviewer dimulai dari keadaan bersih:

```bash
psql -U developer -d forumapi -c "TRUNCATE comment_likes, replies, comments, threads, authentications, users CASCADE;"
```

Pastikan pula repository bersifat publik, dan lampirkan tautan repository
beserta URL HTTPS pada student notes.

## 8. Penanganan masalah umum

| Gejala | Penyebab yang paling sering |
| --- | --- |
| 502 Bad Gateway | Aplikasi mati atau port tidak cocok. Periksa `pm2 logs forum-api` |
| Certbot gagal | DNS belum propagasi, atau port 80 tertutup |
| CD gagal autentikasi | `SSH_USERNAME` salah, atau private key tidak lengkap |
| CD gagal saat `git pull` | Ada perubahan lokal di server. Jalankan `git reset --hard` |
| Migrasi gagal | Dipasang dengan `--omit=dev`, sehingga `node-pg-migrate` tidak ada |
| Postman gagal di request pertama | Basis data masih berisi data pengujian sebelumnya |
