#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "cli_bridge.h"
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

static void printEscaped(const char *str) {
    putchar('"');
    if (str != NULL) {
        for (int i = 0; str[i] != '\0'; i++) {
            char c = str[i];
            if (c == '"' || c == '\\') {
                putchar('\\');
                putchar(c);
            } else if (c == '\n') {
                fputs("\\n", stdout);
            } else if (c == '\r') {
                fputs("\\r", stdout);
            } else if (c == '\t') {
                fputs("\\t", stdout);
            } else {
                putchar(c);
            }
        }
    }
    putchar('"');
}

static void printResponse(int ok,
                          const char *message,
                          const struct EventResult *ev,
                          const struct ResourceShortage *sh,
                          const struct Game *game) {
    printf("{\n");
    printf("  \"ok\": %s,\n", ok ? "true" : "false");
    printf("  \"message\": ");
    printEscaped(message);
    printf(",\n");

    if (ev != NULL) {
        printf("  \"event\": {\"type\": %d, \"title\": ", (int)ev->type);
        printEscaped(ev->title);
        printf(", \"description\": ");
        printEscaped(ev->description);
        printf("},\n");
    } else {
        printf("  \"event\": null,\n");
    }

    if (sh != NULL) {
        printf("  \"shortage\": {\"food\": %s, \"water\": %s, \"oxygen\": %s, \"energy\": %s},\n",
               sh->foodShortage ? "true" : "false",
               sh->waterShortage ? "true" : "false",
               sh->oxygenShortage ? "true" : "false",
               sh->energyShortage ? "true" : "false");
    } else {
        printf("  \"shortage\": null,\n");
    }

    printf("  \"buildingCosts\": [%d,%d,%d,%d,%d,%d,%d,%d],\n",
           getBuildingCost(HABITAT),
           getBuildingCost(FARM),
           getBuildingCost(WATER_EXTRACTOR),
           getBuildingCost(OXYGEN_GENERATOR),
           getBuildingCost(POWER_GENERATOR),
           getBuildingCost(RESEARCH_LAB),
           getBuildingCost(MEDICAL_CENTER),
           getBuildingCost(RECREATION_CENTER));

    if (game != NULL) {
        printf("  \"state\": ");
        writeGameJson(game, stdout);
    } else {
        printf("  \"state\": null\n");
    }
    printf("}\n");
}

int runCliApi(int argc, char *argv[]) {
    if (argc < 3) {
        printResponse(0, "Missing API command.", NULL, NULL, NULL);
        return 1;
    }

    srand((unsigned int)time(NULL));

    const char *cmd = argv[2];
    struct Game colony;

    if (strcmp(cmd, "new") == 0) {
        initGame(&colony);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(1, "Koloni baru berhasil didaratkan di NOVA-7.", NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "load") == 0) {
        enum SaveStatus st = loadGame(&colony, DEFAULT_SAVE_PATH);
        if (st != SAVE_OK) {
            printResponse(0, "File save utama belum ditemukan atau tidak valid.", NULL, NULL, NULL);
            return 0;
        }
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(1, "Permainan berhasil dimuat dari slot utama.", NULL, NULL, &colony);
        return 0;
    }

    if (loadGame(&colony, WEB_SESSION_PATH) != SAVE_OK) {
        initGame(&colony);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
    }

    if (strcmp(cmd, "state") == 0) {
        colony.score = calculateColonyScore(&colony);
        printResponse(1, "State koloni dimuat.", NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "save") == 0) {
        if (saveGame(&colony, DEFAULT_SAVE_PATH) == SAVE_OK) {
            exportGameJsonFile(&colony, DEFAULT_JSON_STATE_PATH);
            printResponse(1, "Permainan disimpan ke saves/colony.dat.", NULL, NULL, &colony);
        } else {
            printResponse(0, "Gagal menyimpan permainan.", NULL, NULL, &colony);
        }
        return 0;
    }

    if (strcmp(cmd, "next-day") == 0) {
        if (!colony.isRunning || colony.status == STATUS_GAME_OVER) {
            printResponse(0, "Koloni telah runtuh (Game Over).", NULL, NULL, &colony);
            return 0;
        }
        colony.day++;
        struct ResourceShortage sh = updateDailyResources(&colony);
        updateDailyPopulation(&colony, sh);

        struct EventResult ev = {0};
        ev.type = EVENT_NONE;
        if (colony.isRunning) {
            ev = triggerDailyEvent(&colony);
        }
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);

        const char *msg = (colony.status == STATUS_GAME_OVER)
                              ? "GAME OVER: Seluruh kolonis telah gugur!"
                              : "Pergantian hari selesai disimulasikan.";
        printResponse(1, msg, &ev, &sh, &colony);
        return 0;
    }

    if (strcmp(cmd, "build") == 0 && argc >= 6) {
        int type = atoi(argv[3]);
        int x = atoi(argv[4]);
        int y = atoi(argv[5]);
        int ok = buildStructure(&colony, (enum BuildingType)type, x, y);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Bangunan berhasil didirikan!"
                         : "Gagal membangun: cek material, petak terbuka, atau medan berbatu.",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "upgrade") == 0 && argc >= 4) {
        int id = atoi(argv[3]);
        int ok = upgradeBuilding(&colony, id);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Level bangunan berhasil ditingkatkan!"
                         : "Gagal upgrade: material kurang atau bangunan hancur.",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "repair") == 0 && argc >= 4) {
        int id = atoi(argv[3]);
        int ok = repairBuilding(&colony, id);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Bangunan diperbaiki ke 100%!"
                         : "Gagal repair: kondisi sudah penuh atau material kurang.",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "toggle") == 0 && argc >= 4) {
        int id = atoi(argv[3]);
        int ok = toggleBuildingActive(&colony, id);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Status aktif bangunan diubah."
                         : "Gagal mengubah status: bangunan rusak (0% HP).",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "assign-job") == 0 && argc >= 5) {
        int id = atoi(argv[3]);
        int job = atoi(argv[4]);
        int ok = assignColonistJob(&colony, id, (enum Occupation)job);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Pekerjaan kolonis diperbarui."
                         : "Gagal mengubah pekerjaan kolonis.",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "sort-health") == 0) {
        sortColonistsByHealth(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(1, "Kolonis diurutkan berdasarkan kesehatan paling kritis.", NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "unlock-tech") == 0 && argc >= 4) {
        int techId = atoi(argv[3]);
        int ok = unlockTechnology(&colony, techId);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(ok,
                      ok ? "Teknologi berhasil dibuka!"
                         : "Gagal riset: syarat teknologi belum terpenuhi atau RP kurang.",
                      NULL, NULL, &colony);
        return 0;
    }

    if (strcmp(cmd, "explore") == 0 && argc >= 5) {
        int x = atoi(argv[3]);
        int y = atoi(argv[4]);
        struct ExplorationResult res = exploreTile(&colony, x, y);
        colony.score = calculateColonyScore(&colony);
        saveGame(&colony, WEB_SESSION_PATH);
        printResponse(res.success, res.message, NULL, NULL, &colony);
        return 0;
    }

    printResponse(0, "Perintah API tidak dikenali atau argumen kurang.", NULL, NULL, &colony);
    return 1;
}
