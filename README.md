# Forum API

RESTful API forum diskusi dengan autentikasi, thread, komentar, balasan, dan fitur
menyukai komentar. Dibangun dengan Express dan PostgreSQL mengikuti clean architecture.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env     # sesuaikan kredensial database
npm run migrate          # migrasi database utama
npm run migrate:test     # migrasi database pengujian
npm start
```

## Pengujian

```bash
npm run test             # unit, integration, dan functional test
npm run test:coverage    # beserta laporan coverage
npm run lint
```

## Struktur

| Direktori | Isi |
| --- | --- |
| `src/Domains` | entitas dan kontrak repository (abstrak) |
| `src/Applications` | use case dan kontrak layanan |
| `src/Infrastructures` | implementasi PostgreSQL, keamanan, dan HTTP server |
| `src/Interfaces` | route dan handler Express |
| `migrations` | skema database (node-pg-migrate) |

## Endpoint

| Method | Path |
| --- | --- |
| POST | `/users` |
| POST, PUT, DELETE | `/authentications` |
| POST | `/threads` |
| GET | `/threads/{threadId}` |
| POST, DELETE | `/threads/{threadId}/comments[/{commentId}]` |
| POST, DELETE | `/threads/{threadId}/comments/{commentId}/replies[/{replyId}]` |
| PUT | `/threads/{threadId}/comments/{commentId}/likes` |

## Deployment

Pengujian otomatis berjalan pada setiap pull request ke `main`
(`.github/workflows/ci.yml`), dan deployment berjalan pada setiap push ke `main`
(`.github/workflows/cd.yml`). Konfigurasi reverse proxy, HTTPS, dan pembatasan
90 permintaan per menit pada `/threads` ada di `nginx.conf`.
