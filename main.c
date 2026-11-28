#include <stdio.h>
#include "game.h"
#include "resource.h"
#include "population.h"
#include "event.h"
#include "save.h"
#include "statistics.h"
#include "json_export.h"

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

static void handleSaveGame(const struct Game *game) {
    enum SaveStatus status = saveGame(game, DEFAULT_SAVE_PATH);
    if (status == SAVE_OK) {
        printf("[SAVE] Permainan berhasil disimpan ke '%s'.\n", DEFAULT_SAVE_PATH);
    } else {
        printf("[SAVE GAGAL] Tidak dapat menyimpan file (kode error: %d).\n", status);
    }
}

static void handleExportJson(const struct Game *game) {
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
        printf("  2. Lihat Daftar Populasi\n");
        printf("  3. Urutkan Kolonis Berdasarkan Kesehatan Kritis (Sort)\n");
        printf("  4. Ubah Pekerjaan Kolonis (Assign Job)\n");
        printf("  5. Lihat Statistik & Skor Koloni\n");
        printf("  6. Simpan Permainan (Save Game)\n");
        printf("  7. Export State ke JSON (%s)\n", DEFAULT_JSON_STATE_PATH);
        printf("  0. Kembali ke Main Menu\n");
        printf("Pilih aksi: ");

        int choice = readInt();
        switch (choice) {
            case 1:
                advanceDay(game);
                break;
            case 2:
                printPopulationPanel(game);
                break;
            case 3:
                sortColonistsByHealth(game);
                printf("[OK] Daftar kolonis diurutkan dari kesehatan paling kritis.\n");
                printPopulationPanel(game);
                break;
            case 4:
                handleAssignJob(game);
                break;
            case 5:
                printStatistics(game);
                break;
            case 6:
                handleSaveGame(game);
                break;
            case 7:
                handleExportJson(game);
                break;
            case 0:
                return;
            default:
                printf("Pilihan tidak tersedia.\n");
                break;
        }
    }
}

int main(void) {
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
