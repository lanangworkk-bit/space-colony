#include <stdio.h>
#include <string.h>
#include "game.h"
#include "resource.h"
#include "population.h"
#include "building.h"
#include "map.h"
#include "research.h"
#include "exploration.h"
#include "event.h"
#include "save.h"
#include "statistics.h"
#include "json_export.h"
#include "cli_bridge.h"

static void clearInputBuffer(void) {
    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF) {
    }
}

static int readInt(void) {
    int value;
    while (scanf("%d", &value) != 1) {
        clearInputBuffer();
        printf("Input tidak valid. Masukkan angka: ");
    }
    clearInputBuffer();
    return value;
}

static const char *getOccupationName(enum Occupation job) {
    switch (job) {
        case ENGINEER:   return "Engineer";
        case SCIENTIST:  return "Scientist";
        case FARMER:     return "Farmer";
        case TECHNICIAN: return "Technician";
        case WORKER:     return "Worker";
        default:         return "Unknown";
    }
}

static void printPopulationPanel(const struct Game *game) {
    printf("\n================ POPULATION PANEL ================\n");
    printf("ID  | Name         | Role       | HP  | Mor | Prd | Status\n");
    printf("----+--------------+------------+-----+-----+-----+-------\n");
    for (int i = 0; i < game->populationCount; i++) {
        const struct Population *c = &game->colonists[i];
        printf("%-3d | %-12s | %-10s | %-3d | %-3d | %-3d | %s\n",
               c->id,
               c->name,
               getOccupationName(c->occupation),
               c->health,
               c->morale,
               c->productivity,
               c->isAlive ? "ALIVE" : "DEAD");
    }
    printf("==================================================\n");
}

static void handleAssignJob(struct Game *game) {
    printPopulationPanel(game);
    printf("Masukkan ID kolonis yang ingin diubah pekerjaannya: ");
    int id = readInt();

    printf("Pilih pekerjaan baru:\n");
    printf("  0. Engineer\n  1. Scientist\n  2. Farmer\n  3. Technician\n  4. Worker\n");
    printf("Pilihan (0-4): ");
    int job = readInt();

    if (assignColonistJob(game, id, (enum Occupation)job)) {
        printf("[OK] Pekerjaan kolonis ID %d berhasil diperbarui.\n", id);
    } else {
        printf("[GAGAL] ID tidak ditemukan, kolonis sudah gugur, atau pilihan profesi salah.\n");
    }
}

static void handlePopulationMenu(struct Game *game) {
    printf("\n--- Manajemen Populasi ---\n");
    printf("  1. Lihat Daftar Populasi\n");
    printf("  2. Urutkan Kolonis Berdasarkan Kesehatan Kritis (Sort)\n");
    printf("  3. Ubah Pekerjaan Kolonis (Assign Job)\n");
    printf("  0. Kembali\n");
    printf("Pilih: ");

    int choice = readInt();
    switch (choice) {
        case 1:
            printPopulationPanel(game);
            break;
        case 2:
            sortColonistsByHealth(game);
            printf("[OK] Daftar kolonis diurutkan dari kesehatan paling kritis.\n");
            printPopulationPanel(game);
            break;
        case 3:
            handleAssignJob(game);
            break;
        case 0:
            break;
        default:
            printf("Pilihan tidak tersedia.\n");
            break;
    }
}

static void handleBuildingMenu(struct Game *game) {
    printBuildingList(game);
    printf("\n--- Manajemen Bangunan (Material: %d) ---\n", game->resources.material);
    printf("  1. Bangun Gedung Baru (Build)\n");
    printf("  2. Upgrade Level Gedung\n");
    printf("  3. Perbaiki Gedung (Repair - 15 Material)\n");
    printf("  4. Nyalakan / Matikan Gedung (ON/OFF)\n");
    printf("  0. Kembali\n");
    printf("Pilih: ");

    int choice = readInt();
    switch (choice) {
        case 1: {
            printColonyMap(game);
            printf("\nJenis Bangunan:\n");
            printf("  0. Habitat           (%d Material)\n", getBuildingCost(HABITAT));
            printf("  1. Farm              (%d Material)\n", getBuildingCost(FARM));
            printf("  2. Water Extractor   (%d Material)\n", getBuildingCost(WATER_EXTRACTOR));
            printf("  3. Oxygen Generator  (%d Material)\n", getBuildingCost(OXYGEN_GENERATOR));
            printf("  4. Power Generator   (%d Material)\n", getBuildingCost(POWER_GENERATOR));
            printf("  5. Research Lab      (%d Material)\n", getBuildingCost(RESEARCH_LAB));
            printf("  6. Medical Center    (%d Material)\n", getBuildingCost(MEDICAL_CENTER));
            printf("  7. Recreation Center (%d Material)\n", getBuildingCost(RECREATION_CENTER));
            printf("Pilih tipe bangunan (0-7): ");
            int type = readInt();
            printf("Masukkan koordinat X (0-%d): ", MAP_SIZE - 1);
            int x = readInt();
            printf("Masukkan koordinat Y (0-%d): ", MAP_SIZE - 1);
            int y = readInt();

            if (buildStructure(game, (enum BuildingType)type, x, y)) {
                printf("[OK] Bangunan berhasil didirikan di (%d, %d)!\n", x, y);
                game->score = calculateColonyScore(game);
            } else {
                printf("[GAGAL] Tidak bisa membangun di (%d, %d): cek tipe, material, area terbuka, atau tanah berbatu.\n", x, y);
            }
            break;
        }
        case 2: {
            printf("Masukkan ID bangunan yang ingin di-upgrade: ");
            int id = readInt();
            if (upgradeBuilding(game, id)) {
                printf("[OK] Bangunan ID %d berhasil di-upgrade!\n", id);
            } else {
                printf("[GAGAL] ID tidak ditemukan, bangunan hancur, atau material tidak cukup.\n");
            }
            break;
        }
        case 3: {
            printf("Masukkan ID bangunan yang ingin diperbaiki: ");
            int id = readInt();
            if (repairBuilding(game, id)) {
                printf("[OK] Bangunan ID %d berhasil diperbaiki ke 100%%! (Nyalakan via ON/OFF jika sebelumnya mati).\n", id);
                game->score = calculateColonyScore(game);
            } else {
                printf("[GAGAL] ID tidak ditemukan, kondisi sudah 100%%, atau material tidak cukup.\n");
            }
            break;
        }
        case 4: {
            printf("Masukkan ID bangunan yang ingin diubah statusnya: ");
            int id = readInt();
            if (toggleBuildingActive(game, id)) {
                printf("[OK] Status operasi bangunan ID %d berhasil diubah.\n", id);
                game->score = calculateColonyScore(game);
            } else {
                printf("[GAGAL] ID tidak ditemukan atau bangunan rusak total (health 0).\n");
            }
            break;
        }
        case 0:
            break;
        default:
            printf("Pilihan tidak tersedia.\n");
            break;
    }
}

static void handleExploration(struct Game *game) {
    printColonyMap(game);
    printf("\nMasukkan koordinat X yang ingin dieksplorasi (0-%d): ", MAP_SIZE - 1);
    int x = readInt();
    printf("Masukkan koordinat Y yang ingin dieksplorasi (0-%d): ", MAP_SIZE - 1);
    int y = readInt();

    struct ExplorationResult res = exploreTile(game, x, y);
    printf("[%s] %s\n", res.success ? "EKSPLORASI" : "GAGAL", res.message);
    game->score = calculateColonyScore(game);

    if (game->status == STATUS_GAME_OVER || !game->isRunning) {
        printf("\n[GAME OVER] Ekspedisi terakhir menewaskan kolonis terakhir di NOVA-7.\n");
        printStatistics(game);
    }
}

static void handleResearch(struct Game *game) {
    printResearchTree(game);
    printf("\nMasukkan ID teknologi yang ingin diriset (-1 untuk batal): ");
    int techId = readInt();
    if (techId == -1) {
        return;
    }

    if (unlockTechnology(game, techId)) {
        printf("[OK] Teknologi ID %d berhasil diteliti dan diterapkan!\n", techId);
        game->score = calculateColonyScore(game);
    } else {
        printf("[GAGAL] Teknologi sudah terbuka, prasyarat belum terpenuhi, atau Research Points kurang.\n");
    }
}

static void advanceDay(struct Game *game) {
    game->day++;

    struct ResourceShortage shortage = updateDailyResources(game);
    updateDailyPopulation(game, shortage);

    printf("\n>>> MEMASUKI HARI KE-%d DI NOVA-7 <<<\n", game->day);
    if (shortage.foodShortage)   printf("[PERINGATAN] Krisis Makanan! Kesehatan & moral menurun.\n");
    if (shortage.waterShortage)  printf("[PERINGATAN] Krisis Air! Kesehatan & moral menurun tajam.\n");
    if (shortage.oxygenShortage) printf("[DARURAT] Krisis Oksigen! Nyawa kolonis terancam!\n");
    if (shortage.energyShortage) printf("[PERINGATAN] Krisis Energi! Fasilitas koloni terganggu.\n");

    if (game->isRunning) {
        struct EventResult ev = triggerDailyEvent(game);
        printf("[EVENT - %s] %s\n", ev.title, ev.description);
    }

    game->score = calculateColonyScore(game);

    if (game->status == STATUS_GAME_OVER || !game->isRunning) {
        printf("\n[GAME OVER] Seluruh kolonis di NOVA-7 telah gugur.\n");
        printStatistics(game);
    }
}

static void handleSaveAndExport(const struct Game *game) {
    enum SaveStatus status = saveGame(game, DEFAULT_SAVE_PATH);
    if (status == SAVE_OK) {
        printf("[SAVE] Permainan berhasil disimpan ke '%s'.\n", DEFAULT_SAVE_PATH);
    } else {
        printf("[SAVE GAGAL] Tidak dapat menyimpan file (kode error: %d).\n", status);
    }

    if (exportGameJsonFile(game, DEFAULT_JSON_STATE_PATH)) {
        printf("[JSON] State koloni diekspor ke '%s'.\n", DEFAULT_JSON_STATE_PATH);
    } else {
        printf("[JSON GAGAL] Tidak dapat mengekspor JSON ke '%s'.\n", DEFAULT_JSON_STATE_PATH);
    }
}

static void runColonySession(struct Game *game) {
    while (game->isRunning) {
        printColonyStatus(game);
        printf("Menu Koloni:\n");
        printf("  1. Lanjut ke Hari Berikutnya (Next Day)\n");
        printf("  2. Lihat Peta Koloni 10x10 (Colony Map)\n");
        printf("  3. Manajemen Bangunan (Build / Upgrade / Repair / ON-OFF)\n");
        printf("  4. Eksplorasi Wilayah (Explore Tile)\n");
        printf("  5. Riset Teknologi (Research Lab)\n");
        printf("  6. Manajemen Populasi (Daftar / Sort / Assign Job)\n");
        printf("  7. Lihat Statistik & Skor Koloni\n");
        printf("  8. Simpan Game & Export JSON\n");
        printf("  0. Kembali ke Main Menu\n");
        printf("Pilih aksi: ");

        int choice = readInt();
        switch (choice) {
            case 1:
                advanceDay(game);
                break;
            case 2:
                printColonyMap(game);
                break;
            case 3:
                handleBuildingMenu(game);
                break;
            case 4:
                handleExploration(game);
                break;
            case 5:
                handleResearch(game);
                break;
            case 6:
                handlePopulationMenu(game);
                break;
            case 7:
                printStatistics(game);
                break;
            case 8:
                handleSaveAndExport(game);
                break;
            case 0:
                return;
            default:
                printf("Pilihan tidak tersedia.\n");
                break;
        }
    }
}

int main(int argc, char *argv[]) {
    if (argc > 1 && strcmp(argv[1], "--api") == 0) {
        return runCliApi(argc, argv);
    }

    struct Game colony;
    int menuRunning = 1;

    while (menuRunning) {
        printf("\n==========================================\n");
        printf("  SPACE COLONY: THE NOVA-7 SURVIVAL\n");
        printf("==========================================\n");
        printf("  1. New Game  (Mulai Koloni Baru)\n");
        printf("  2. Load Game (Muat dari '%s')\n", DEFAULT_SAVE_PATH);
        printf("  0. Exit      (Keluar)\n");
        printf("Pilih menu: ");

        int choice = readInt();
        switch (choice) {
            case 1:
                initGame(&colony);
                colony.score = calculateColonyScore(&colony);
                runColonySession(&colony);
                break;
            case 2: {
                enum SaveStatus st = loadGame(&colony, DEFAULT_SAVE_PATH);
                if (st == SAVE_OK) {
                    printf("[LOAD] Koloni Hari ke-%d berhasil dimuat!\n", colony.day);
                    runColonySession(&colony);
                } else if (st == SAVE_ERR_OPEN) {
                    printf("[LOAD GAGAL] File save '%s' belum ditemukan.\n", DEFAULT_SAVE_PATH);
                } else if (st == SAVE_ERR_VERSION) {
                    printf("[LOAD GAGAL] Versi file save tidak cocok.\n");
                } else {
                    printf("[LOAD GAGAL] File save rusak atau tidak valid.\n");
                }
                break;
            }
            case 0:
                menuRunning = 0;
                printf("Sampai jumpa, Komandan NOVA-7!\n");
                break;
            default:
                printf("Pilihan tidak tersedia.\n");
                break;
        }
    }

    return 0;
}
