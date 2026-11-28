# SPACE COLONY — The NOVA-7 Survival Project

Game simulasi survival dan manajemen koloni luar angkasa. Pemain memimpin koloni manusia di planet asing **NOVA-7** dan harus mempertahankan kelangsungan hidupnya dengan mengelola sumber daya, populasi, bangunan, teknologi, dan eksplorasi.

Mode utama: **Endless Survival** — permainan berlanjut selama koloni masih mampu bertahan.

## Status

**Sprint 1 — Foundation.**

Proyek belum dapat dimainkan. Saat ini yang sedang dibangun adalah fondasi tipe data (`enum` dan `struct`) serta struktur modul.

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Game engine | C11, GCC, Standard C Library |
| Build | Makefile (menyusul) |
| Frontend (nanti) | HTML5, Tailwind CSS, JavaScript |
| Version control | Git |

Seluruh logika simulasi berada di C. Frontend hanya bertugas menampilkan data dan mengirim perintah — bukan menghitung produksi, konsumsi, atau kematian kolonis.

## Struktur proyek

```text
SPACE_COLONY/
├── main.c                # entry point
├── include/
│   ├── config.h          # konstanta global: ukuran peta, batas, nilai awal
│   ├── game.h            # tipe data inti: enum dan struct
│   ├── resource.h        # produksi, konsumsi, maintenance
│   ├── population.h      # status dan simulasi kolonis
│   └── event.h           # peristiwa acak
├── src/
│   ├── game.c            # inisialisasi dan status koloni
│   ├── resource.c        # simulasi sumber daya
│   ├── population.c      # simulasi populasi
│   └── event.c           # penerapan peristiwa
├── data/                 # (menyusul) data statis game
├── saves/                # (menyusul) file save
├── tests/                # (menyusul) pengujian
└── Makefile              # (menyusul)
```

## Cara build

`Makefile` belum ada. Untuk sementara:

```sh
gcc -std=c11 -Wall -Wextra -Iinclude main.c src/game.c src/resource.c src/population.c src/event.c -o space_colony
```

Perintah di atas belum pernah diverifikasi karena compiler belum terpasang di lingkungan pengembangan saat repo ini dibuat. Kalau ada error, itu bahan perbaikan berikutnya, bukan kegagalan.

## Peta jalan

1. **Foundation** — struktur direktori, tipe data inti
2. **Game initialization** — kondisi awal koloni
3. **Resource simulation** — produksi, konsumsi, perubahan harian
4. **Population simulation** — kesehatan, moral, produktivitas, kematian
5. **Building system** — pembangunan, upgrade, perbaikan, maintenance
6. **Advanced systems** — research, exploration, random events
7. **Persistence** — save/load, statistik
8. **Terminal game completion** — menu, game loop, dashboard
9. **Backend integration** — protokol komunikasi engine dan frontend
10. **Frontend development** — dashboard visual, peta koloni
11. **Integration and polish**

## Catatan

Proyek ini dikerjakan sebagai sarana belajar: algoritma dan pemrograman dalam C, sekaligus rekayasa perangkat lunak (arsitektur modular, pengujian, dokumentasi, version control).
