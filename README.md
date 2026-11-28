# SPACE COLONY — The NOVA-7 Survival Project

Game simulasi survival dan manajemen koloni luar angkasa. Pemain memimpin koloni manusia di planet asing **NOVA-7** dan harus mempertahankan kelangsungan hidupnya dengan mengelola sumber daya, populasi, bangunan, teknologi, dan eksplorasi.

Mode utama: **Endless Survival** — permainan berlanjut selama koloni masih mampu bertahan.

## Status Pengembangan

**Sprint 1–11 Selesai:**
- **Sprint 1–8 (Game Terminal C Lengkap):** Fondasi tipe data, inisialisasi koloni, simulasi sumber daya, manajemen populasi (*searching* & *sorting*), sistem bangunan, peta `10×10`, riset teknologi, eksplorasi, peristiwa acak, *save/load* biner tervalidasi, statistik, dan menu terminal interaktif.
- **Sprint 9 (Backend Integration):** Pengekspor JSON (`json_export`) dan antarmuka `--api` CLI (`cli_bridge`) dengan penyimpanan sesi biner.
- **Sprint 10–11 (Visual Web Interface & Finalisasi):** Relay server (`start_web.ps1` / `server.py`), antarmuka futuristik Sci-Fi di `frontend/` (HTML5, Tailwind CSS, JavaScript), unit test otomatis di `tests/test_engine.c`, dan dokumentasi proyek.

## Arsitektur Sistem

Seluruh logika inti simulasi berada di **C11**. Relay server dan JavaScript frontend hanya meneruskan perintah dan menampilkan data JSON ke layar:

```mermaid
flowchart LR
    UI["Web Frontend (HTML5 + Tailwind + JS)"] -->|"POST /api (cmd, args)"| RELAY["Relay Server (start_web.ps1 / server.py)"]
    RELAY -->|"./space_colony --api cmd args"| CLI["C CLI Bridge (src/cli_bridge.c)"]
    CLI --> ENGINE["C11 Simulation Engine (src/*.c)"]
    ENGINE <-->|"Read / Write Binary State"| SAVE["saves/web_session.dat & colony.dat"]
    ENGINE -->|"JSON via stdout"| RELAY
    RELAY -->|"application/json"| UI
```

## Peta Implementasi Konsep Akademik C11

| No | Konsep Pemrograman C | Implementasi di Proyek NOVA-7 |
| --- | --- | --- |
| 1 | Variabel & Tipe Data | `int`, `char`, `uint32_t` di `config.h`, `game.h`, `save.c` |
| 2 | Operator | Aritmetika & modulo (`i % 5`, `productivity / 50`), logika (`&&`, `\|\|`, `!`) di `game.c`, `resource.c`, `population.c` |
| 3 | Input & Output | `printf`, `scanf` tervalidasi (`readInt`, `clearInputBuffer`) di `main.c` |
| 4 | Percabangan `if-else` | Validasi batas stok `< 0`, kelayakan bangun, prasyarat riset di `resource.c`, `map.c`, `research.c` |
| 5 | `switch-case` | Mapping profesi, tipe bangunan, peristiwa acak, menu koloni di `resource.c`, `event.c`, `main.c` |
| 6 | Perulangan (`for`, `while`) | Simulasi harian populasi/bangunan, *game loop* utama di `population.c`, `main.c` |
| 7 | Array 1D & 2D | `colonists[MAX_POPULATION]`, `buildings[MAX_BUILDINGS]`, dan peta `map[MAP_SIZE][MAP_SIZE]` (`10×10`) di `game.h` |
| 8 | String | `snprintf`, `strcmp`, dan *JSON string escaping* di `game.c`, `event.c`, `json_export.c`, `cli_bridge.c` |
| 9 | Function | Pemecahan tugas terstruktur + fungsi pembantu `static` di setiap modul `src/*.c` |
| 10 | Pointer | Pengiriman state via `struct Game *game`, `const struct Game *game`, dan `*game = temp` di `save.c` |
| 11 | `struct` & `enum` | `Resources`, `Population`, `Building`, `Tile`, `Technology`, `Game`, `ColonyStats` di `game.h` & `statistics.h` |
| 12 | Searching & Sorting | *Linear Search* (`findColonistById`) dan *Bubble Sort* (`sortColonistsByHealth`) di `population.c` |
| 13 | Random Number Generation | `srand((unsigned int)time(NULL))` & `rand()` untuk peta acak, event harian, dan hasil eksplorasi |
| 14 | File Handling | Simpan/muat biner (`fopen`, `fwrite`, `fread`, `fclose`) + validasi *magic number* `"NOV7"` di `save.c` |
| 15 | Modular Programming | Pemisahan kontrak `include/*.h` dan implementasi `src/*.c` + `Makefile` |

## Struktur Direktori

```text
SPACE_COLONY/
├── main.c                  # entry point (Terminal Menu & --api dispatcher)
├── server.py               # relay server HTTP Python 3 (opsional)
├── start_web.ps1           # relay server HTTP PowerShell bawaan Windows
├── Makefile                # skrip build GCC (`make` & `make test`)
├── include/
│   ├── config.h            # konstanta global koloni
│   ├── game.h              # struct & enum inti permainan
│   ├── resource.h          # produksi, konsumsi, maintenance, krisis harian
│   ├── population.h        # searching, sorting, job, simulasi populasi
│   ├── building.h          # bangun, upgrade, repair, toggle aktif
│   ├── map.h               # validasi koordinat & render peta 10×10
│   ├── research.h          # pohon teknologi & prasyarat riset
│   ├── exploration.h       # ekspedisi petak & risiko medan
│   ├── event.h             # peristiwa acak harian NOVA-7
│   ├── save.h              # persistensi biner & kode status error
│   ├── statistics.h        # statistik & skor koloni
│   ├── json_export.h       # serialisasi state C ke format JSON
│   └── cli_bridge.h        # antarmuka CLI API untuk frontend
├── src/                    # seluruh implementasi modul C11
├── frontend/
│   ├── index.html          # antarmuka visual 10 komponen (HTML5 + Tailwind)
│   ├── css/style.css       # gaya HUD Sci-Fi & grid peta
│   ├── js/api.js           # klien komunikasi HTTP ke engine C
│   ├── js/app.js           # controller & renderer DOM
│   └── assets/             # aset visual
├── data/
│   └── sample_state.json   # snapshot contoh untuk mode Preview UI
├── saves/                  # lokasi penyimpanan save game & sesi web
└── tests/
    └── test_engine.c       # unit test otomatis seluruh modul engine C
```

## Cara Menjalankan Proyek

### 1. Kompilasi Engine C & Unit Test (Butuh GCC)
```sh
make
./space_colony
```
Menjalankan seluruh unit test:
```sh
make test
```
Atau kompilasi manual di Windows PowerShell:
```powershell
gcc -std=c11 -Wall -Wextra -Iinclude main.c src/game.c src/resource.c src/population.c src/building.c src/map.c src/research.c src/exploration.c src/event.c src/save.c src/statistics.c src/json_export.c src/cli_bridge.c -o space_colony.exe
.\space_colony.exe
```

### 2. Menjalankan Aplikasi Visual Web (`http://localhost:8080`)
Di Windows (tanpa perlu install Python):
```powershell
powershell -ExecutionPolicy Bypass -File .\start_web.ps1
```
Atau menggunakan Python 3 (lintas OS):
```sh
python server.py
```
Lalu buka browser ke **`http://localhost:8080`**. Jika `space_colony.exe` sudah dikompilasi, seluruh permainan berjalan penuh dari engine C; jika belum dikompilasi, tombol **Preview UI Snapshot** tetap dapat dipakai untuk meninjau tampilan dashboard.

## Kontribusi Tim

| Anggota | GitHub | Tanggung Jawab Modul |
| --- | --- | --- |
| **Orang 1** (*Colony Life, Persistence & Integration*) | `lanangworkk-bit` | `config.h`, `game.*`, `resource.*`, `population.*`, `event.*`, `save.*`, `statistics.*`, `json_export.*`, `cli_bridge.*`, `tests/test_engine.c`, integrasi `main.c`, `server.py`, `start_web.ps1`, `frontend/` |
| **Orang 2** (*World, Infrastructure & Tech*) | `NyssINI` | `map.*`, `building.*`, `research.*`, `exploration.*` |
