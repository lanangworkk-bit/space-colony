# SPACE COLONY — The NOVA-7 Survival Project

Game simulasi survival dan manajemen koloni luar angkasa. Pemain memimpin koloni manusia di planet asing **NOVA-7** dan harus mempertahankan kelangsungan hidupnya dengan mengelola sumber daya, populasi, bangunan, teknologi, dan eksplorasi.

Mode utama: **Endless Survival** — permainan berlanjut selama koloni masih mampu bertahan.

## Status Saat Ini

**Fondasi & Engine Dasar Selesai (Siap Dikerjakan Paralel oleh 2 Orang):**
- **Sprint 1 — Foundation:** `config.h` dan seluruh tipe data inti di `game.h` selesai.
- **Sprint 2 — Game Initialization:** inisialisasi game, resource, populasi awal (20 kolonis), peta `10×10`, dan dashboard awal di `game.c` selesai.
- **Sprint 3 — Resource Simulation:** produksi (bangunan + pekerjaan kolonis), konsumsi harian, maintenance bangunan, validasi batas `0`, dan deteksi krisis di `resource.h` / `resource.c` selesai.
- **Sprint 4 — Population Simulation:** pencarian (`Linear Search`), penugasan pekerjaan, pengurutan kesehatan (`Bubble Sort`), dan simulasi harian + kematian di `population.h` / `population.c` selesai.
- **Random Event System:** 6 kejadian acak + hari tenang (`EVENT_NONE`) di `event.h` / `event.c` selesai.

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Game engine | C11, GCC, Standard C Library |
| Build | `Makefile` (GCC) |
| Frontend (nanti) | HTML5, Tailwind CSS, JavaScript |
| Version control | Git & GitHub |

Seluruh logika simulasi berada di C. Modul logika di `src/*.c` (selain fungsi tampilan khusus) dijaga murni tanpa `printf` agar siap dipakai baik oleh antarmuka Terminal maupun Web Frontend pada Sprint 9–10.

## Struktur Proyek

```text
SPACE_COLONY/
├── main.c                # entry point program
├── include/
│   ├── config.h          # konstanta global: ukuran peta, batas, nilai awal
│   ├── game.h            # tipe data inti: enum, struct, dan fungsi dasar
│   ├── resource.h        # produksi, konsumsi, maintenance, krisis harian
│   ├── population.h      # searching, sorting, penugasan kerja, simulasi harian
│   └── event.h           # peristiwa acak harian NOVA-7
├── src/
│   ├── game.c            # inisialisasi game dan tampilan status koloni
│   ├── resource.c        # simulasi sumber daya
│   ├── population.c      # simulasi populasi
│   └── event.c           # logika peristiwa acak
├── data/                 # data statis game (disiapkan via .gitkeep)
├── saves/                # file save permainan (disiapkan via .gitkeep)
├── tests/                # pengujian fitur (disiapkan via .gitkeep)
└── Makefile              # skrip kompilasi GCC
```

## Cara Build & Jalankan

Menggunakan `make` (jika tersedia):

```sh
make
./space_colony
```

Atau kompilasi manual dengan GCC dari folder root proyek:

```sh
gcc -std=c11 -Wall -Wextra -Iinclude main.c src/game.c src/resource.c src/population.c src/event.c -o space_colony
```

*(Catatan: di PowerShell Windows jalankan hasil kompilasi dengan `.\space_colony.exe`.)*

## Kontrak Teknis Engine (Wajib Dipatuhi Orang 1 & Orang 2)

Agar modul baru tetap sinkron dengan kode yang sudah ada di `include/config.h`, `include/game.h`, `src/resource.c`, dan `src/population.c`, ikuti aturan berikut:

1. **Koordinat Peta 2D:** Peta diakses sebagai `game->map[y][x]` (`y` = baris `0..MAP_SIZE-1`, `x` = kolom `0..MAP_SIZE-1`).
2. **Penanda Petak Kosong:** `buildingId = -1` berarti belum ada bangunan. Saat membangun gedung baru dengan ID `id`, wajib mengisi `game->map[y][x].buildingId = id`.
3. **Eksplorasi Awal:** `isExplored = 1` berarti sudah terbuka. Zona tengah `x: 3..6, y: 3..6` (`16` petak) sudah terbuka sejak Hari ke-1, dan inti `x: 4..5, y: 4..5` dijamin bertipe `PLAIN`.
4. **Status Aktif Bangunan:** Bangunan dihitung beroperasi oleh modul `resource` dan `population` jika `isActive == 1 && health > 0`.
5. **Biaya Maintenance & Produksi (`src/resource.c`):**
   - `POWER_GENERATOR` mengonsumsi `material` sebesar nilai `maintenance`; semua tipe bangunan lain mengonsumsi `energy` sebesar nilai `maintenance`.
   - Bangunan penghasil (`FARM`, `WATER_EXTRACTOR`, `OXYGEN_GENERATOR`, `POWER_GENERATOR`, `RESEARCH_LAB`) menyetor hasil sebesar `buildings[i].production`.
6. **Efek Bangunan Layanan (`src/population.c`):**
   - `MEDICAL_CENTER` aktif memberi `+5 * level` kesehatan per hari ke seluruh kolonis hidup.
   - `RECREATION_CENTER` aktif memberi `+5 * level` moral per hari ke seluruh kolonis hidup.
7. **Pemisahan I/O:** Jangan menaruh `printf`/`scanf` di dalam fungsi simulasi inti (`src/*.c`) agar mudah diuji dan siap integrasi JSON/Web di Sprint 9–10.

## Pembagian Scope Kerja Tim (2 Orang)

| Orang 1 (*Colony Life & Persistence*) | Orang 2 (*World, Infrastructure & Tech*) |
| --- | --- |
| `population.h` / `population.c` *(Selesai)* | `map.h` / `map.c` *(Grid `10×10`, validasi koordinat)* |
| `event.h` / `event.c` *(Selesai)* | `building.h` / `building.c` *(Build, upgrade, repair, aktif/nonaktif)* |
| `save.h` / `save.c` *(Save/load + validasi file)* | `research.h` / `research.c` *(Pohon teknologi & prasyarat)* |
| `statistics.h` / `statistics.c` *(Rekap & skor koloni)* | `exploration.h` / `exploration.c` *(Eksplorasi petak, temuan & risiko)* |
| Sprint 8–10: Main menu, log event, panel populasi & save | Sprint 8–10: Menu aksi harian, `nextDay()`, peta & panel bangunan/riset |

### Aturan Git untuk Kerja Berdua

1. Pastikan selalu tarik kondisi `main` terbaru sebelum membuat branch baru:
   ```sh
   git pull origin main
   ```
2. Kerjakan modul masing-masing di branch terpisah (jangan commit langsung ke `main` bersamaan):
   - Orang 1: `git checkout -b feat/save-stats`
   - Orang 2: `git checkout -b feat/map-building`
3. Lakukan Pull Request / review kode bersama sebelum menggabungkan branch ke `main`.
