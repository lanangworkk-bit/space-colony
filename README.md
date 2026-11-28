# SPACE COLONY — The NOVA-7 Survival Project

Game simulasi survival dan manajemen koloni luar angkasa. Pemain memimpin koloni manusia di planet asing **NOVA-7** dan harus mempertahankan kelangsungan hidupnya dengan mengelola sumber daya, populasi, bangunan, teknologi, dan eksplorasi.

Mode utama: **Endless Survival** — permainan berlanjut selama koloni masih mampu bertahan.

## Status Saat Ini

**Sprint 1–8 Selesai (Game Terminal C Lengkap Terintegrasi dari Orang 1 & Orang 2):**
- **Sprint 1–2 (Foundation & Init):** `config.h`, `game.h`, `game.c` — tipe data inti, inisialisasi koloni, peta `10×10`, populasi, dan teknologi awal.
- **Sprint 3 (Resource Simulation):** `resource.h`, `resource.c` — produksi bangunan + kolonis, konsumsi harian, maintenance, validasi batas `0`, dan deteksi krisis.
- **Sprint 4 (Population Simulation):** `population.h`, `population.c` — *Linear Search*, *Bubble Sort* kesehatan kritis, penugasan pekerjaan, kesehatan, moral, produktivitas, dan kematian.
- **Sprint 5 (Building & Map System):** `map.h`/`map.c`, `building.h`/`building.c` — peta grid `10×10`, bangun gedung, upgrade, perbaikan, ON/OFF, dan bonus teknologi.
- **Sprint 6 (Advanced Systems):** `research.h`/`research.c`, `exploration.h`/`exploration.c`, `event.h`/`event.c` — pohon teknologi 6 riset, ekspedisi wilayah dengan risiko, dan 6 peristiwa acak.
- **Sprint 7 (Persistence & Statistics):** `save.h`/`save.c`, `statistics.h`/`statistics.c` — simpan/muat biner tervalidasi (*magic number* + versi + batas data) dan skor koloni.
- **Sprint 8 & Awal Sprint 9:** `main.c`, `Makefile`, `tests/test_engine.c`, serta `json_export.h`/`json_export.c` (ekspor JSON untuk jembatan ke Frontend Web).

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Game engine | C11, GCC, Standard C Library |
| Build | `Makefile` (GCC) |
| Frontend (berikutnya) | HTML5, Tailwind CSS, JavaScript |
| Version control | Git & GitHub |

Seluruh logika simulasi berada di C. Modul logika di `src/*.c` (selain fungsi tampilan khusus) dijaga murni tanpa `printf` agar siap dipakai oleh antarmuka Terminal maupun Web Frontend pada Sprint 9–11.

## Struktur Proyek

```text
SPACE_COLONY/
├── main.c                # main menu & game loop terminal lengkap
├── include/
│   ├── config.h          # konstanta global: ukuran peta, batas, nilai awal
│   ├── game.h            # tipe data inti: enum, struct, dan fungsi dasar
│   ├── resource.h        # produksi, konsumsi, maintenance, krisis harian
│   ├── population.h      # searching, sorting, penugasan kerja, simulasi harian
│   ├── building.h        # bangun, upgrade, repair, toggle aktif bangunan
│   ├── map.h             # validasi koordinat & render peta 10x10
│   ├── research.h        # pohon teknologi & prasyarat riset
│   ├── exploration.h     # eksplorasi wilayah & risiko ekspedisi
│   ├── event.h           # peristiwa acak harian NOVA-7
│   ├── save.h            # simpan & muat file save biner tervalidasi
│   ├── statistics.h      # rekap metrik & skor koloni
│   └── json_export.h     # pengekspor state C ke JSON
├── src/                  # implementasi seluruh modul engine C
├── data/                 # data statis game
├── saves/                # file save & snapshot JSON (terabaikan di Git)
├── tests/
│   └── test_engine.c     # unit test otomatis seluruh modul engine
└── Makefile              # skrip kompilasi GCC (`make` dan `make test`)
```

## Cara Build & Jalankan

Menggunakan `make`:

```sh
make
./space_colony
```

Menjalankan unit test:

```sh
make test
```

Atau kompilasi manual dengan GCC dari folder root proyek:

```sh
gcc -std=c11 -Wall -Wextra -Iinclude main.c src/game.c src/resource.c src/population.c src/building.c src/map.c src/research.c src/exploration.c src/event.c src/save.c src/statistics.c src/json_export.c -o space_colony
```

*(Catatan: di PowerShell Windows jalankan hasil kompilasi dengan `.\space_colony.exe`.)*

## Kontribusi Tim (Orang 1 & Orang 2)

| Orang 1 (*Colony Life & Persistence*) | Orang 2 (*World, Infrastructure & Tech*) |
| --- | --- |
| `population.*`, `event.*`, `save.*`, `statistics.*`, `json_export.*`, `tests/test_engine.c`, integrasi `main.c` | `map.*`, `building.*`, `research.*`, `exploration.*` |
